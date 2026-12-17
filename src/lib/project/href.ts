/** Keep `proyecto` on a link, along with any query the href already has. */
export function withProyecto(href: string, key: string): string {
  const split = href.split("?");
  const path = split[0] ?? href;
  const params = new URLSearchParams(split[1] ?? "");
  params.set("proyecto", key);
  return `${path}?${params.toString()}`;
}
