'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import * as d3 from 'd3';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { Episode, Cluster, getCategoryColor } from './types';

interface Props {
  episodes: Episode[];
  clusters: Cluster[];
  activeCluster: number | null;
  activeTag: string | null;
  hoveredEpisode: string | null;
  onClusterClick: (clusterId: number | null) => void;
  onTagChange: (tag: string | null) => void;
  onEpisodeHover: (episodeId: string | null) => void;
  onEpisodeClick: (episodeId: string) => void;
}

export default function KnowledgeConstellation({
  episodes,
  clusters,
  activeCluster,
  activeTag,
  hoveredEpisode,
  onClusterClick,
  onTagChange,
  onEpisodeHover,
}: Props) {
  const locale = useLocale();
  const t = useTranslations('podcastNotesPage');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    episode: Episode;
  } | null>(null);
  // 点をタップ／クリックすると、その点のツールチップがその場に残り、詳細ページへのリンクが出る（2026-12-04 スマホの FB。
  // 以前は下の一覧へスクロールしようとするだけで、一覧に出ていない点では何も起きなかった）。何もない所を押すか、ズーム・移動で閉じる。
  const [pinned, setPinned] = useState<{ x: number; y: number; episode: Episode } | null>(null);
  const transformRef = useRef(d3.zoomIdentity);
  const animationRef = useRef<number>(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      setDimensions({ width, height });
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const getColor = useCallback(
    (episode: Episode) => {
      return getCategoryColor(episode.category, episode.categoryColor);
    },
    []
  );

  const getScale = useCallback(() => {
    if (episodes.length === 0) return { xScale: d3.scaleLinear(), yScale: d3.scaleLinear() };

    const xExtent = d3.extent(episodes, (e) => e.embedding2d[0]) as [number, number];
    const yExtent = d3.extent(episodes, (e) => e.embedding2d[1]) as [number, number];

    const isMobile = dimensions.width < 768;
    const padding = isMobile ? 30 : 60;
    const xScale = d3
      .scaleLinear()
      .domain([xExtent[0] - 0.5, xExtent[1] + 0.5])
      .range([padding, dimensions.width - padding]);
    const yScale = d3
      .scaleLinear()
      .domain([yExtent[0] - 0.5, yExtent[1] + 0.5])
      .range([padding, dimensions.height - padding]);

    return { xScale, yScale };
  }, [episodes, dimensions]);

  // Draw function
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || dimensions.width === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = dimensions.width * dpr;
    canvas.height = dimensions.height * dpr;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, dimensions.width, dimensions.height);

    const { xScale, yScale } = getScale();
    const t = transformRef.current;

    // Draw cluster connection lines (subtle)
    ctx.globalAlpha = 0.06;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.5;
    for (const cluster of clusters) {
      const clusterEpisodes = episodes.filter((e) => e.cluster === cluster.id);
      const cx = t.applyX(xScale(cluster.center[0]));
      const cy = t.applyY(yScale(cluster.center[1]));

      for (const ep of clusterEpisodes) {
        const ex = t.applyX(xScale(ep.embedding2d[0]));
        const ey = t.applyY(yScale(ep.embedding2d[1]));
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      }
    }

    // Draw episode dots
    for (const ep of episodes) {
      const x = t.applyX(xScale(ep.embedding2d[0]));
      const y = t.applyY(yScale(ep.embedding2d[1]));
      const color = getColor(ep);
      const isActive =
        (activeCluster === null && activeTag === null) ||
        (activeCluster !== null && ep.cluster === activeCluster) ||
        (activeTag !== null && ep.category === activeTag);
      const isHovered = hoveredEpisode === ep.id;

      const baseRadius = 4 * t.k;
      const radius = isHovered ? baseRadius * 1.8 : baseRadius;

      // Glow effect
      if (isActive) {
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius * 3);
        gradient.addColorStop(0, color + '40');
        gradient.addColorStop(1, color + '00');
        ctx.globalAlpha = isHovered ? 0.6 : 0.3;
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, radius * 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Dot
      ctx.globalAlpha = isActive ? 0.9 : 0.15;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();

      // Bright core
      if (isActive) {
        ctx.globalAlpha = isHovered ? 1 : 0.7;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(x, y, radius * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw cluster labels
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#ffffff';
    const labelSize = dimensions.width < 768 ? 10 : 12;
    ctx.font = `${labelSize}px "Space Grotesk", sans-serif`;
    ctx.textAlign = 'center';
    for (const cluster of clusters) {
      const cx = t.applyX(xScale(cluster.center[0]));
      const cy = t.applyY(yScale(cluster.center[1])) - 20 * t.k;
      const isActiveCluster =
        (activeCluster === null && activeTag === null) ||
        activeCluster === cluster.id ||
        (activeTag !== null && cluster.label === activeTag);
      ctx.globalAlpha = isActiveCluster ? 0.6 : 0.15;
      ctx.fillText(cluster.label, cx, cy);
    }

    ctx.globalAlpha = 1;
  }, [episodes, clusters, dimensions, activeCluster, activeTag, hoveredEpisode, getColor, getScale]);

  useEffect(() => {
    draw();
  }, [draw]);

  // Zoom behavior
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || dimensions.width === 0) return;

    const zoom = d3
      .zoom<HTMLCanvasElement, unknown>()
      .scaleExtent([0.5, 5])
      .on('zoom', (event) => {
        transformRef.current = event.transform;
        setPinned(null);
        draw();
      });

    d3.select(canvas).call(zoom);

    return () => {
      d3.select(canvas).on('.zoom', null);
    };
  }, [dimensions, draw]);

  // the episode nearest to a point on the canvas (within `radius` px), and where it is drawn
  const nearest = useCallback(
    (clientX: number, clientY: number, radius: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      const { xScale, yScale } = getScale();
      const tr = transformRef.current;
      let best: { x: number; y: number; episode: Episode } | null = null;
      let bestDist = radius;
      for (const ep of episodes) {
        const x = tr.applyX(xScale(ep.embedding2d[0]));
        const y = tr.applyY(yScale(ep.embedding2d[1]));
        const dist = Math.hypot(px - x, py - y);
        if (dist < bestDist) { bestDist = dist; best = { x, y, episode: ep }; }
      }
      return best;
    },
    [episodes, getScale]
  );

  // Mouse interaction
  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const hit = nearest(e.clientX, e.clientY, 20);
      if (hit) {
        const closest = hit.episode;
        setTooltip(hit);
        onEpisodeHover(closest.id);
        canvas.style.cursor = 'pointer';
      } else {
        setTooltip(null);
        onEpisodeHover(null);
        canvas.style.cursor = 'default';
      }
    },
    [nearest, onEpisodeHover]
  );

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      // a finger is less precise than a mouse: a wider radius on touch screens
      const coarse = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
      const hit = nearest(e.clientX, e.clientY, coarse ? 28 : 20);
      if (hit) {
        setPinned(hit);
        onEpisodeHover(hit.episode.id);
      } else {
        setPinned(null);
        onEpisodeHover(null);
        onClusterClick(null);
      }
    },
    [nearest, onEpisodeHover, onClusterClick]
  );

  // what the tooltip shows: the pinned episode (with its link), else the one under the mouse
  const shown = pinned ?? tooltip;
  const TIP_W = Math.min(280, Math.max(160, dimensions.width - 16));
  const tipLeft = shown ? Math.max(8, Math.min(shown.x + 12, dimensions.width - TIP_W - 8)) : 0;
  // above the dot; below it when there is no room above
  const tipAbove = shown ? shown.y > 120 : true;

  return (
    <div ref={containerRef} className="relative w-full h-full min-h-[450px] md:min-h-[600px]">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ width: dimensions.width, height: dimensions.height }}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => {
          setTooltip(null);
          if (!pinned) onEpisodeHover(null);
        }}
        onClick={handleClick}
      />

      {/* Tooltip */}
      {shown && (
        <div
          className={`absolute z-10 px-3 py-2 rounded-lg ${pinned ? 'pointer-events-auto' : 'pointer-events-none'}`}
          style={{
            left: tipLeft,
            width: TIP_W,
            ...(tipAbove ? { bottom: dimensions.height - shown.y + 14 } : { top: shown.y + 14 }),
            backgroundColor: 'rgba(10, 10, 26, 0.95)',
            border: `1px solid ${getColor(shown.episode)}40`,
            backdropFilter: 'blur(8px)',
          }}
        >
          <p className="text-white text-body font-medium leading-tight mb-1">
            {shown.episode.title}
          </p>
          <p className="text-label text-white/75">
            {shown.episode.podcast}
          </p>
          {pinned ? (
            <Link
              href={`/${locale}/experiment/podcast-notes/${shown.episode.id}`}
              className="mt-2 -mb-1 inline-flex min-h-[44px] items-center gap-1.5 text-body-sm font-space-grotesk text-white hover:text-white/80 underline-offset-4 hover:underline"
            >
              {t('viewFullEpisode')}
              <span aria-hidden="true">→</span>
            </Link>
          ) : (
            // PC: the hover preview says how to open it
            <p className="mt-1 text-caption text-white/60">{t('constellationClickHint')}</p>
          )}
        </div>
      )}

      {/* Category filter pills */}
      <div className="absolute bottom-4 left-4 right-4 flex flex-nowrap overflow-x-auto md:flex-wrap md:overflow-visible gap-1 md:gap-1.5 justify-start md:justify-center scrollbar-hide">
        <button
          onClick={() => { onClusterClick(null); onTagChange(null); }}
          className={`px-2 py-1 md:px-3 md:py-1.5 rounded-full text-caption md:text-body font-space-grotesk transition-all shrink-0 ${
            activeCluster === null && activeTag === null
              ? 'bg-white/20 text-white'
              : 'bg-white/5 text-white/75 hover:bg-white/10 hover:text-white'
          }`}
        >
          All
        </button>
        {clusters.map((c) => {
          const isActive = activeTag === c.label || activeCluster === c.id;
          return (
            <button
              key={c.id}
              onClick={() => onTagChange(isActive ? null : c.label)}
              className={`inline-flex items-center gap-1.5 px-2 py-1 md:px-3 md:py-1.5 rounded-full text-caption md:text-body font-space-grotesk transition-all shrink-0 ${
                isActive ? 'text-white' : 'text-white/75 hover:text-white'
              }`}
              style={{
                backgroundColor: isActive ? getCategoryColor(c.label) + '66' : 'rgba(255,255,255,0.05)',
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: isActive ? '#fff' : getCategoryColor(c.label) }}
              />
              {c.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
