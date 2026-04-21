/** Indent every non-empty line of `block` by `spaces` spaces. */
export function indent(block: string, spaces = 2): string {
  const pad = ' '.repeat(spaces);
  return block
    .split('\n')
    .map((line) => (line.length === 0 ? line : pad + line))
    .join('\n');
}

/** Render an object-literal schema body from a list of `key: value` entries. */
export function renderObjectBody(entries: string[]): string {
  if (entries.length === 0) return '{}';
  return `{\n${entries.map((e) => `  ${e},`).join('\n')}\n}`;
}

/** Filter out null entries and join with a consistent separator. */
export function joinSections(sections: Array<string | null | undefined>): string {
  return sections.filter((s): s is string => Boolean(s && s.length > 0)).join('\n\n');
}
