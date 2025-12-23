export function getLegalFileName(text: string): string {
  return text
    .replace(' ', '-')
    .replace(/[^\u4e00-\u9fa5a-zA-Z0-9_-]/g, '')
    .toLowerCase();
}
