type DateProp = { date?: { start?: string } | null } | undefined;

/**
 * The date shown for an episode: Release Date, else the day it was added.
 * `追加日` holds the original added time. The Notion page's created_time was reset to the
 * copy date when the database moved to another workspace (2026-12-25), so it comes last.
 */
export function podcastPageDate(
  props: Record<string, unknown>,
  createdTime?: string
): string {
  const release = (props['Release Date'] as DateProp)?.date?.start;
  if (release) return release;
  const added = (props['追加日'] as DateProp)?.date?.start;
  if (added) return new Date(added).toISOString().split('T')[0];
  return createdTime?.split('T')[0] ?? '';
}
