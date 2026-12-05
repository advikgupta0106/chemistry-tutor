// Today only: a 160px band at the top of the page where the grid shows at
// full strength. Purely decorative; it sits behind the content.
export default function GridHero() {
  return <div aria-hidden="true" className="grid-hero pointer-events-none absolute inset-x-0 top-0 -z-10 h-40" />;
}
