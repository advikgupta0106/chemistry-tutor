// The Atomica wordmark as one inline SVG, 28px tall. "at" and "mica" are
// Poppins 600 (the app always loads it); an atom takes the place of the "o":
// an orbit ring with the letters' stroke weight, a nucleus and one electron,
// sized and placed exactly where Poppins puts its "o", on the baseline.
// Letters use currentColor (ink); the atom uses pen.
//
// Units are Poppins at font-size 100, measured in a browser: "at" advances
// 106.6, "o" 63.8 (ink 3.4 to 60.4, x-height 56.3, overshoot 0.9), "mica"
// 260.6; the letters' stems are about 13 units thick.
const AT_ADVANCE = 106.6;
const O_ADVANCE = 63.8;
const O_CENTRE_X = AT_ADVANCE + (3.4 + 60.4) / 2;
const O_CENTRE_Y = -(56.3 - 0.9) / 2;
const RING_RADIUS = (60.4 - 3.4 - 13) / 2;
const STROKE = 13;
const VIEW = { x: 0, y: -80, w: 428, h: 82 };
const HEIGHT = 28;

export default function Logo() {
  const font = { fontFamily: "var(--font-poppins), Poppins, sans-serif", fontWeight: 600, fontSize: 100 };
  const electronAngle = -Math.PI / 4;

  return (
    <svg
      viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
      height={HEIGHT}
      width={Math.round((HEIGHT * VIEW.w) / VIEW.h)}
      role="img"
      aria-label="Atomica"
      className="block text-ink"
    >
      <text x={0} y={0} fill="currentColor" style={font}>
        at
      </text>
      <g fill="var(--pen)">
        <circle cx={O_CENTRE_X} cy={O_CENTRE_Y} r={RING_RADIUS} fill="none" stroke="var(--pen)" strokeWidth={STROKE} />
        <circle cx={O_CENTRE_X} cy={O_CENTRE_Y} r={8} />
        <circle
          cx={O_CENTRE_X + Math.cos(electronAngle) * (RING_RADIUS + STROKE / 2 + 1)}
          cy={O_CENTRE_Y + Math.sin(electronAngle) * (RING_RADIUS + STROKE / 2 + 1)}
          r={7.5}
        />
      </g>
      <text x={AT_ADVANCE + O_ADVANCE} y={0} fill="currentColor" style={font}>
        mica
      </text>
    </svg>
  );
}
