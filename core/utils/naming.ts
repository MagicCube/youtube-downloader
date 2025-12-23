export function getLegalFileName(text: string) {
  return text.replace(/\s/g, '-').toLowerCase();
}
