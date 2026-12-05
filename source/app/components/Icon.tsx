/**
 * Two-tone line icons from the 10Pearls Indigo V2 glyph set (brand.md §3.4), copied
 * from the skill's ICONS. Stroke --ink, one accent element in --violet (override with
 * `accent`, e.g. the danger colour in error panels). One concept, one glyph.
 */
const GLYPHS = {
  doc: `<path d="M14 6h14l8 8v28H14z"/><polyline points="28,6 28,14 36,14"/><line class="acc" x1="19" y1="24" x2="31" y2="24"/><line x1="19" y1="31" x2="31" y2="31"/>`,
  layers: `<polygon points="24,6 42,16 24,26 6,16"/><polyline class="acc" points="6,24 24,34 42,24"/><polyline points="6,32 24,42 42,32"/>`,
  shield: `<path d="M24 6l16 6v10c0 11-7 17-16 20-9-3-16-9-16-20V12z"/><path class="acc" d="M17 24l5 5 9-10"/>`,
  growth: `<polyline class="acc" points="8,34 20,22 28,28 40,14"/><polyline points="32,14 40,14 40,22"/>`,
  clock: `<circle cx="24" cy="24" r="18"/><polyline class="acc" points="24,14 24,24 32,28"/>`,
  chat: `<path d="M8 12h32v22H20l-8 7v-7H8z"/><line class="acc" x1="16" y1="20" x2="32" y2="20"/><line x1="16" y1="27" x2="26" y2="27"/>`,
  check: `<circle cx="24" cy="24" r="18"/><polyline class="acc" points="16,24 22,30 33,18"/>`,
  alert: `<path d="M24 8l18 32H6z"/><line class="acc" x1="24" y1="20" x2="24" y2="30"/><circle class="acc" cx="24" cy="35" r="1.6"/>`,
  bolt: `<polygon class="acc" points="26,4 10,26 22,26 18,44 38,20 26,20"/>`,
  checklist: `<path d="M16 10h20a2 2 0 0 1 2 2v28a2 2 0 0 1-2 2H16a2 2 0 0 1-2-2V12a2 2 0 0 1 2-2z"/><polyline class="acc" points="19,20 21,22 25,18"/><polyline class="acc" points="19,30 21,32 25,28"/><line x1="29" y1="20" x2="33" y2="20"/><line x1="29" y1="30" x2="33" y2="30"/>`,
  code: `<polyline points="16,16 8,24 16,32"/><polyline points="32,16 40,24 32,32"/><line class="acc" x1="26" y1="12" x2="22" y2="36"/>`,
} as const;

export type IconName = keyof typeof GLYPHS;

export function Icon({ name, size = 24, accent, label }: { name: IconName; size?: number; accent?: string; label?: string }) {
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      stroke="var(--ink)"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={accent ? ({ "--icon-accent": accent } as React.CSSProperties) : undefined}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{ __html: GLYPHS[name] }}
    />
  );
}
