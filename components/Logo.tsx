// The wordmark PNG is white letters with a teal atom, which disappears on
// light paper. Its shape is used as a mask instead, in two slices, so the
// letters take `ink` and the atom takes `pen` in either theme. Nothing is
// redrawn: same file, same proportions, same sizes.
const ASPECT_RATIO = 1041 / 236;
const MASK = "url(/brand/atomica-wordmark.png) center / 100% 100% no-repeat";

// Where the atom sits in the artwork, as a share of its width.
const ATOM_LEFT = (262 / 1041) * 100;
const ATOM_RIGHT = (480 / 1041) * 100;

const sizeMap = {
  sm: { height: 28 },
  md: { height: 36 },
  lg: { height: 88 },
} as const;

export default function Logo({ size = "md" }: { size?: keyof typeof sizeMap }) {
  const { height } = sizeMap[size];
  const width = Math.round(height * ASPECT_RATIO);
  const mask = { mask: MASK, WebkitMask: MASK };

  return (
    <span
      role="img"
      aria-label="Atomica"
      className="relative block max-w-full"
      style={{ width, aspectRatio: `${1041} / ${236}` }}
    >
      <span
        className="absolute inset-0 bg-ink"
        style={{ ...mask, clipPath: `inset(0 ${100 - ATOM_LEFT}% 0 0)` }}
      />
      <span
        className="absolute inset-0 bg-pen"
        style={{ ...mask, clipPath: `inset(0 ${100 - ATOM_RIGHT}% 0 ${ATOM_LEFT}%)` }}
      />
      <span
        className="absolute inset-0 bg-ink"
        style={{ ...mask, clipPath: `inset(0 0 0 ${ATOM_RIGHT}%)` }}
      />
    </span>
  );
}
