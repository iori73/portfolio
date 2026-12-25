/**
 * Podcast Notes データパイプライン
 *
 * Notion DB → ローカル埋め込み（transformers.js）→ UMAP 次元削減 → JSON 出力
 *
 * 埋め込みは @huggingface/transformers（多言語 MiniLM）を CPU 上でローカル実行する。
 * OpenAI API キーもネットワーク課金も不要。日本語コンテンツにも対応。
 *
 * Usage:
 *   node scripts/generate-podcast-data.js
 *   node scripts/generate-podcast-data.js --skip-embeddings  (埋め込みを省略しカテゴリ配置)
 */

const { Client } = require('@notionhq/client');
const fs = require('fs');
const path = require('path');
const { resolveOfficialCovers } = require('./lib/itunes-cover');
// 番組名の表記ゆれ → 正式名（src/lib/podcastShowName.ts と同じ表と規則。2026-12-04）
const SHOW_ALIASES = require('../src/data/podcast-show-aliases.json').aliases;
const EPISODE_SHOW = require('../src/data/podcast-show-aliases.json').episodeShow || {};
function canonicalShowName(raw, pageId) {
  const fixed = pageId ? EPISODE_SHOW[String(pageId).replace(/-/g, '')] : undefined;
  if (fixed) return fixed;
  const name = String(raw || '').trim()
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  if (!name) return 'Unknown';
  return SHOW_ALIASES[name] || name;
}

// Load .env.local if running locally
try { require('dotenv').config({ path: path.join(__dirname, '..', '.env.local') }); } catch {}

const NOTION_API_KEY = process.env.NOTION_API_KEY;
const NOTION_DB_ID = process.env.NOTION_PODCAST_DB_ID;
const SKIP_EMBEDDINGS = process.argv.includes('--skip-embeddings');
const METADATA_ONLY = process.argv.includes('--metadata-only');

// 埋め込みモデル: 多言語 MiniLM（384 次元, max 128 tokens, 50+ 言語）。
const EMBEDDING_MODEL = 'Xenova/paraphrase-multilingual-MiniLM-L12-v2';

const CATEGORY_COLORS = {
  'Technology': '#6C5CE7',
  'AI': '#6C5CE7',
  'Al': '#6C5CE7',
  'Science': '#0984E3',
  'Biology & Nature': '#00B894',
  'Design & Art': '#FD79A8',
  'Business': '#FDCB6E',
  'Career': '#F39C12',
  'Startup & VC': '#E17055',
  'Education': '#74B9FF',
  'Liberal Arts': '#A29BFE',
  'Others': '#636E72',
};

const DEFAULT_COLOR = '#B2BEC3';

// ─── Notion helpers ───────────────────────────────────────

const notion = new Client({ auth: NOTION_API_KEY });

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function withRetry(fn, maxRetries = 3) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (err.status === 429 && attempt < maxRetries - 1) {
        const retryAfter = parseInt(err.headers?.get?.('retry-after') || '60', 10);
        const waitSec = Math.max(retryAfter, 60) + attempt * 30;
        console.log(`  Rate limited, waiting ${waitSec}s before retry (attempt ${attempt + 1}/${maxRetries})...`);
        await sleep(waitSec * 1000);
      } else {
        throw err;
      }
    }
  }
}

async function fetchAllPages() {
  // Resolve the data source from the database ID, so moving the DB only needs new env values.
  const db = await withRetry(() => notion.databases.retrieve({ database_id: NOTION_DB_ID }));
  const dataSourceId = db.data_sources?.[0]?.id;
  if (!dataSourceId) throw new Error('No data source found for NOTION_PODCAST_DB_ID');

  const pages = [];
  let cursor = undefined;
  let hasMore = true;

  while (hasMore) {
    const response = await withRetry(() =>
      notion.dataSources.query({
        data_source_id: dataSourceId,
        start_cursor: cursor,
        page_size: 100,
      })
    );

    pages.push(...response.results);
    hasMore = response.has_more;
    cursor = response.next_cursor;
    await sleep(500);
  }

  console.log(`Fetched ${pages.length} pages from Notion`);
  if (pages.length === 0) {
    // 0件のまま進むと UMAP が不可解なエラーで落ち、原因が埋もれる（2026-10 に8週間気づけなかった）
    console.error(
      'No pages found. The Notion integration likely lost access to the podcast DB ' +
        '(Notion DB → ••• → Connections → add the integration), or the data source ID changed.'
    );
    process.exit(1);
  }
  return pages;
}

function extractRichText(richTextArr) {
  if (!richTextArr) return '';
  return richTextArr.map((t) => t.plain_text).join('');
}

function normalizeCategoryName(name) {
  if (name === 'Al') return 'AI';
  return name;
}

// Same rule as src/lib/podcastPageDate.ts (this script is plain CommonJS and cannot import it).
function podcastPageDate(props, createdTime) {
  const release = props['Release Date']?.date?.start;
  if (release) return release;
  const added = props['追加日']?.date?.start;
  if (added) return new Date(added).toISOString().split('T')[0];
  return createdTime?.split('T')[0] || '';
}

function extractPageMetadata(page) {
  const props = page.properties;
  const rawCategory = props.Category?.select?.name || null;
  // Notion color name of the Category option; the site's category colors follow it.
  const categoryColor = props.Category?.select?.color || null;
  const category = rawCategory ? normalizeCategoryName(rawCategory) : null;
  return {
    id: page.id,
    title: extractRichText(props.Name?.title) || '(Untitled)',
    podcast: canonicalShowName(props.Podcast?.select?.name, page.id),
    podcastCover: page.cover?.external?.url || page.cover?.file?.url || '',
    category,
    categoryColor,
    tags: [category].filter(Boolean),
    date: podcastPageDate(props, page.created_time),
    url: props.URL?.url || '',
    durationMinutes: props['1. Duration']?.number || 0,
  };
}

async function fetchPageBlocks(pageId) {
  const blocks = [];
  let cursor = undefined;
  let hasMore = true;

  while (hasMore) {
    const response = await withRetry(() =>
      notion.blocks.children.list({
        block_id: pageId,
        start_cursor: cursor,
        page_size: 100,
      })
    );
    blocks.push(...response.results);
    hasMore = response.has_more;
    cursor = response.next_cursor;
  }

  return blocks;
}

/**
 * Section-aware parser: walks Notion blocks and extracts structured content.
 *
 * Notion page structure (confirmed via Playwright):
 *   heading_3 "Basic Information"  → skip (redundant metadata)
 *   heading_3 "Summary"            → summary text + key points
 *   heading_3 "Chapters"           → timestamped chapter list
 *   heading_3 "Transcript"         → full transcript (flag only)
 *
 * Some pages use heading_2 instead of heading_3 for section headers.
 */
function parsePageContent(blocks) {
  let currentSection = null;
  let currentSubSection = null;
  const summaryParts = [];
  const keyLearnings = [];
  const chapters = [];
  let hasTranscript = false;
  // Fallback: collect all text for embedding generation
  const allText = [];

  const SECTION_NAMES = ['basic information', 'summary', 'chapters', 'timestamps', 'transcript'];
  const SKIP_SECTIONS = ['basic information'];
  const SUMMARY_SECTIONS = ['summary'];
  const CHAPTER_SECTIONS = ['chapters', 'timestamps'];
  const TRANSCRIPT_SECTIONS = ['transcript'];
  // Sub-sections within Summary that should be skipped or treated differently
  const KEY_POINT_LABELS = ['主要ポイント', 'key points', 'key learnings', 'key takeaways', 'takeaways'];

  for (const block of blocks) {
    const type = block.type;
    const content = block[type];
    const text = content?.rich_text ? extractRichText(content.rich_text) : '';

    // Detect section headers: headings OR toggle blocks. The "Transcript"
    // section is a collapsible toggle, whose label would otherwise leak into
    // the summary text if only headings were treated as boundaries.
    if (type === 'heading_1' || type === 'heading_2' || type === 'heading_3' || type === 'toggle') {
      const headerLower = text.toLowerCase().trim();
      if (SECTION_NAMES.some((s) => headerLower.includes(s))) {
        if (SKIP_SECTIONS.some((s) => headerLower.includes(s))) {
          currentSection = 'skip';
        } else if (SUMMARY_SECTIONS.some((s) => headerLower.includes(s))) {
          currentSection = 'summary';
        } else if (CHAPTER_SECTIONS.some((s) => headerLower.includes(s))) {
          currentSection = 'chapters';
        } else if (TRANSCRIPT_SECTIONS.some((s) => headerLower.includes(s))) {
          currentSection = 'transcript';
          hasTranscript = true;
        }
        currentSubSection = null;
        continue;
      }
      // Check for sub-section within summary (e.g., "主要ポイント:")
      if (currentSection === 'summary') {
        const subLower = text.toLowerCase().trim();
        if (KEY_POINT_LABELS.some((kp) => subLower.includes(kp))) {
          currentSubSection = 'keypoints';
        } else {
          currentSubSection = 'text';
        }
        continue;
      }
    }

    if (!text) continue;

    // Collect all text for embeddings
    if (currentSection !== 'transcript') {
      allText.push(text);
    }

    // Route text based on current section
    if (currentSection === 'skip') {
      continue;
    } else if (currentSection === 'summary') {
      // Bulleted list items in key points sub-section
      if (currentSubSection === 'keypoints' || type === 'bulleted_list_item') {
        const cleaned = text.replace(/^[•\-・→]\s*/, '').trim();
        if (cleaned.length > 5 && cleaned.length < 500) {
          keyLearnings.push(cleaned);
        }
      } else {
        // Strip common prefixes like "要約:" or "冒頭の内容:" etc.
        const stripped = text.replace(/^(要約|冒頭の内容|中盤の内容)\s*[:：]\s*/, '').trim();
        if (stripped) {
          summaryParts.push(stripped);
        }
      }
    } else if (currentSection === 'chapters') {
      // Parse timestamp lines: "00:00 Title..." or "0:00:00 Title..."
      const match = text.match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s+(.+)/);
      if (match) {
        chapters.push({
          timestamp: match[1],
          title: match[2].substring(0, 100), // cap chapter title length
        });
      }
    } else if (currentSection === 'transcript') {
      // Don't store transcript text, just flag
      hasTranscript = true;
    } else if (currentSection === null) {
      // Before any section header, text might still be useful
      allText.push(text);
    }
  }

  // Build summary: join paragraphs, cap at 500 chars
  let summary = summaryParts.join(' ').trim();
  if (summary.length > 500) {
    summary = summary.substring(0, 497).trim() + '...';
  }

  return {
    summary,
    keyLearnings: keyLearnings.slice(0, 8),
    chapters,
    hasTranscript,
    contentText: allText.join('\n'),
  };
}

// ─── Local Embeddings (transformers.js) ──────────────────

async function generateEmbeddings(texts) {
  if (SKIP_EMBEDDINGS) {
    console.log('Skipping embeddings (--skip-embeddings)');
    return null;
  }

  // ESM-only package — import dynamically from this CommonJS script.
  const { pipeline } = await import('@huggingface/transformers');

  console.log(`Loading local embedding model (${EMBEDDING_MODEL})...`);
  const extractor = await pipeline('feature-extraction', EMBEDDING_MODEL);

  console.log(`Generating embeddings for ${texts.length} texts (local, no API)...`);
  const embeddings = [];
  const batchSize = 16;

  for (let i = 0; i < texts.length; i += batchSize) {
    // Model caps at 128 tokens; the tokenizer truncates. Cap chars to bound work.
    const batch = texts.slice(i, i + batchSize).map((t) => t.substring(0, 4000));

    // Mean-pool token embeddings + L2-normalize → cosine-ready sentence vectors.
    const output = await extractor(batch, { pooling: 'mean', normalize: true });

    embeddings.push(...output.tolist());
    console.log(`  Embedded ${Math.min(i + batchSize, texts.length)}/${texts.length}`);
  }

  return embeddings;
}

// ─── UMAP + Clustering ──────────────────────────────────

function runUMAP(embeddings) {
  const { UMAP } = require('umap-js');

  console.log('Running UMAP dimensionality reduction...');
  const umap = new UMAP({
    nComponents: 2,
    nNeighbors: Math.min(15, Math.floor(embeddings.length / 2)),
    minDist: 0.1,
    spread: 1.0,
  });

  return umap.fit(embeddings);
}

function kMeans(points, k, maxIter = 100) {
  const n = points.length;
  if (n === 0 || k <= 0) return { assignments: [], centroids: [] };

  const centroids = [];
  const used = new Set();
  for (let i = 0; i < k; i++) {
    let idx;
    do {
      idx = Math.floor(Math.random() * n);
    } while (used.has(idx));
    used.add(idx);
    centroids.push([...points[idx]]);
  }

  let assignments = new Array(n).fill(0);

  for (let iter = 0; iter < maxIter; iter++) {
    const newAssignments = points.map((p) => {
      let minDist = Infinity;
      let minIdx = 0;
      for (let c = 0; c < k; c++) {
        const dx = p[0] - centroids[c][0];
        const dy = p[1] - centroids[c][1];
        const dist = dx * dx + dy * dy;
        if (dist < minDist) {
          minDist = dist;
          minIdx = c;
        }
      }
      return minIdx;
    });

    const sums = Array.from({ length: k }, () => [0, 0]);
    const counts = new Array(k).fill(0);
    for (let i = 0; i < n; i++) {
      const c = newAssignments[i];
      sums[c][0] += points[i][0];
      sums[c][1] += points[i][1];
      counts[c]++;
    }
    for (let c = 0; c < k; c++) {
      if (counts[c] > 0) {
        centroids[c][0] = sums[c][0] / counts[c];
        centroids[c][1] = sums[c][1] / counts[c];
      }
    }

    let changed = false;
    for (let i = 0; i < n; i++) {
      if (assignments[i] !== newAssignments[i]) {
        changed = true;
        break;
      }
    }
    assignments = newAssignments;
    if (!changed) break;
  }

  return { assignments, centroids };
}

// Use category-based clustering as fallback when no embeddings
function categoryBasedPositioning(episodes) {
  const categories = [...new Set(episodes.map((e) => e.category || 'Others'))];
  const angleStep = (2 * Math.PI) / categories.length;

  const positions = episodes.map((ep) => {
    const catIdx = categories.indexOf(ep.category || 'Others');
    const angle = angleStep * catIdx;
    const radius = 3 + Math.random() * 2;
    const jitterAngle = angle + (Math.random() - 0.5) * angleStep * 0.7;
    return [
      Math.cos(jitterAngle) * radius + (Math.random() - 0.5) * 1.5,
      Math.sin(jitterAngle) * radius + (Math.random() - 0.5) * 1.5,
    ];
  });

  return positions;
}

// ─── Cluster labeling ────────────────────────────────────

function labelClusters(episodes, assignments, centroids) {
  const k = centroids.length;
  const clusters = [];

  for (let c = 0; c < k; c++) {
    const clusterEpisodes = episodes.filter((_, i) => assignments[i] === c);
    const catCounts = {};
    for (const ep of clusterEpisodes) {
      const cat = ep.category || 'Others';
      catCounts[cat] = (catCounts[cat] || 0) + 1;
    }
    const sortedCats = Object.entries(catCounts).sort((a, b) => b[1] - a[1]);
    const topCat = sortedCats[0]?.[0] || 'Others';

    clusters.push({
      id: c,
      label: topCat,
      center: centroids[c],
      color: CATEGORY_COLORS[topCat] || DEFAULT_COLOR,
      episodeCount: clusterEpisodes.length,
    });
  }

  return clusters;
}

// ─── Main ─────────────────────────────────────────────────

/**
 * Keep one note per episode, in place. Episodes are the same when both the URL
 * (without query string) and the title match. The note with the most content
 * stays; ties go to the most recent date. Returns the number removed.
 */
function dedupeEpisodes(episodes) {
  const key = (ep) =>
    `${String(ep.url || '').split('?')[0].trim()}\u0000${String(ep.title || '').trim()}`;
  const richness = (ep) =>
    (ep.summary || '').length +
    100 * (ep.keyLearnings || []).length +
    50 * (ep.chapters || []).length +
    (ep.hasTranscript ? 200 : 0);
  const best = new Map();
  for (const ep of episodes) {
    if (!ep.url) continue;
    const k = key(ep);
    const cur = best.get(k);
    if (!cur || richness(ep) > richness(cur) ||
        (richness(ep) === richness(cur) && String(ep.date) > String(cur.date))) {
      best.set(k, ep);
    }
  }
  const before = episodes.length;
  const kept = episodes.filter((ep) => !ep.url || best.get(key(ep)) === ep);
  episodes.splice(0, episodes.length, ...kept);
  const removed = before - episodes.length;
  console.log(`Removed ${removed} duplicate note(s) of the same episode`);
  return removed;
}

async function main() {
  console.log('=== Podcast Notes Data Pipeline ===\n');

  if (!NOTION_API_KEY || !NOTION_DB_ID) {
    console.error('Missing NOTION_API_KEY or NOTION_PODCAST_DB_ID in environment');
    process.exit(1);
  }

  // 1. Fetch all pages from Notion
  const pages = await fetchAllPages();

  // 2. Extract metadata for each page
  console.log('Extracting metadata...');
  const episodes = pages.map(extractPageMetadata);

  // 3. Fetch page content (rate-limited) — skip with --metadata-only
  if (!METADATA_ONLY) {
    console.log('Fetching page content...');
    for (let i = 0; i < episodes.length; i++) {
      const blocks = await fetchPageBlocks(episodes[i].id);
      const parsed = parsePageContent(blocks);
      episodes[i].contentText = parsed.contentText;
      episodes[i].summary = parsed.summary;
      episodes[i].keyLearnings = parsed.keyLearnings;
      episodes[i].chapters = parsed.chapters;
      episodes[i].hasTranscript = parsed.hasTranscript;

      await sleep(350);

      if ((i + 1) % 20 === 0) {
        console.log(`  Fetched content for ${i + 1}/${episodes.length} episodes`);
      }
    }
    console.log(`  Fetched content for ${episodes.length}/${episodes.length} episodes`);
  } else {
    console.log('Skipping page content fetch (--metadata-only)');
    for (const ep of episodes) {
      ep.contentText = '';
      ep.summary = '';
      ep.keyLearnings = [];
      ep.chapters = [];
      ep.hasTranscript = false;
    }
  }

  // 3b. Drop duplicate notes of the same episode (the Notion DB has some pages
  // saved two or three times). Same URL alone is not enough: one show has two
  // different episodes under one URL, so the title has to match too.
  dedupeEpisodes(episodes);

  // 4. Generate embeddings
  const embeddingTexts = episodes.map(
    (ep) => `${ep.title}\n${ep.podcast}\n${ep.tags.join(', ')}\n${ep.contentText?.substring(0, 2000) || ''}`
  );

  const embeddings = await generateEmbeddings(embeddingTexts);

  // 5. UMAP + Clustering
  let positions;
  let assignments;
  let centroids;

  if (embeddings) {
    positions = runUMAP(embeddings);
    const numClusters = Math.min(8, Math.max(3, Math.floor(episodes.length / 15)));
    const clustering = kMeans(positions, numClusters);
    assignments = clustering.assignments;
    centroids = clustering.centroids;
  } else {
    console.log('Using category-based positioning (no embeddings)');
    positions = categoryBasedPositioning(episodes);
    const categories = [...new Set(episodes.map((e) => e.category || 'Others'))];
    assignments = episodes.map((ep) => categories.indexOf(ep.category || 'Others'));
    centroids = categories.map((_, i) => {
      const angle = ((2 * Math.PI) / categories.length) * i;
      return [Math.cos(angle) * 3, Math.sin(angle) * 3];
    });
  }

  // 6. Build cluster info
  const clusters = labelClusters(episodes, assignments, centroids);

  // 7. Build podcast stats
  const podcastMap = new Map();
  for (const ep of episodes) {
    if (!podcastMap.has(ep.podcast)) {
      podcastMap.set(ep.podcast, {
        name: ep.podcast,
        cover: ep.podcastCover,
        episodeCount: 0,
        primaryTags: new Set(),
      });
    }
    const pod = podcastMap.get(ep.podcast);
    pod.episodeCount++;
    ep.tags.forEach((t) => pod.primaryTags.add(t));
  }

  const podcasts = [...podcastMap.values()]
    .map((p) => ({ ...p, primaryTags: [...p.primaryTags] }))
    .sort((a, b) => b.episodeCount - a.episodeCount);

  // 7b. Replace per-episode artwork with official show covers (iTunes, cached).
  await resolveOfficialCovers(podcasts);

  // 7c. Prefer a show's dominant Spotify cover (>=70% of its episodes) over iTunes.
  // It is the exact show's art, immune to same-name iTunes mismatches (e.g. "Today I learned").
  const MODE_SHARE_THRESHOLD = 0.7;
  for (const pod of podcasts) {
    const counts = new Map();
    let total = 0;
    for (const e of episodes) {
      if (e.podcast !== pod.name || !e.podcastCover) continue;
      counts.set(e.podcastCover, (counts.get(e.podcastCover) || 0) + 1);
      total++;
    }
    if (!total) continue;
    let best = null;
    let bestN = 0;
    for (const [cover, n] of counts) if (n > bestN) [best, bestN] = [cover, n];
    if (bestN / total >= MODE_SHARE_THRESHOLD) pod.cover = best;
  }

  // 8. Build tag distribution
  const tagDistribution = {};
  for (const ep of episodes) {
    for (const tag of ep.tags) {
      tagDistribution[tag] = (tagDistribution[tag] || 0) + 1;
    }
  }

  // 9. Build output
  const output = {
    episodes: episodes.map((ep, i) => ({
      id: ep.id,
      title: ep.title,
      podcast: ep.podcast,
      podcastCover: ep.podcastCover,
      category: ep.category,
      categoryColor: ep.categoryColor,
      tags: ep.tags,
      date: ep.date,
      url: ep.url,
      durationMinutes: ep.durationMinutes,
      summary: ep.summary,
      keyLearnings: ep.keyLearnings,
      chapters: ep.chapters || [],
      hasTranscript: ep.hasTranscript || false,
      embedding2d: positions[i],
      cluster: assignments[i],
    })),
    podcasts,
    clusters,
    stats: {
      totalEpisodes: episodes.length,
      totalPodcasts: podcasts.length,
      totalCategories: Object.keys(tagDistribution).length,
      tagDistribution,
    },
    meta: {
      generatedAt: new Date().toISOString(),
      hasEmbeddings: !!embeddings,
    },
  };

  // 10. Write output
  const outputPath = path.join(__dirname, '..', 'public', 'data', 'podcast-notes.json');
  fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));
  console.log(`\nOutput written to ${outputPath}`);
  console.log(`  ${output.stats.totalEpisodes} episodes`);
  console.log(`  ${output.stats.totalPodcasts} podcasts`);
  console.log(`  ${output.clusters.length} clusters`);
  console.log(`  Embeddings: ${output.meta.hasEmbeddings ? 'yes' : 'no (category-based fallback)'}`);
}

main().catch((err) => {
  console.error('Pipeline failed:', err);
  process.exit(1);
});
