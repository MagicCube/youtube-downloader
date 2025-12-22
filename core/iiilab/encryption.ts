import md5 from 'md5-hex';

const SALT = '2HT8gjE3xL';

export function encryptGFooter(
  url: string,
  site: 'youtube',
  timestamp: number
): string {
  const footer = `${url}${site}${timestamp}${SALT}`;
  return md5(footer);
}
