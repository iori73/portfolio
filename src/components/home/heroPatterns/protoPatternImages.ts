/**
 * PROTOTYPE (layout G) — a historical image per pattern (public domain / CC0 only), shown in the large round frame.
 * Filled in from the research manifests; patterns without a verified image fall back to a placeholder.
 * crop: [x, y, w, h] as fractions of the image — the part where the pattern is clearest (the frame centres on it).
 */
export type PatternImage = { src: string; title: string; artist: string; date: string; institution: string; url: string; license: string; crop: [number, number, number, number] };

export const PATTERN_IMAGES: Record<string, PatternImage> = {};
