const TABLE_SEPARATOR_REGEX = /^\|?(?:\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/;

export function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:') ||
    (trimmed.startsWith('/') && !trimmed.startsWith('//'))
  );
}

export function isTableSeparatorLine(line: string): boolean {
  return TABLE_SEPARATOR_REGEX.test(line.trim());
}

export function parseTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map((cell) => cell.trim());
}
