import { encryptGFooter } from './encryption';
import { ExtractedStreamingData } from './types';

export async function extractStreamingData(url: string) {
  const timestamp = Math.floor(Date.now() / 1000);
  if (!url.includes('youtube.com/')) {
    throw new Error('Invalid URL');
  }
  const site = 'youtube';
  const gFooter = encryptGFooter(url, site, timestamp);
  const response = await fetch('https://service.iiilab.com/iiilab/extract', {
    headers: {
      'content-type': 'application/json',
      'g-footer': gFooter,
      'g-timestamp': timestamp.toString(),
      origin: 'https://youtube.iiilab.com',
    },
    body: JSON.stringify({
      url,
      site,
    }),
    method: 'POST',
  });
  const data = await response.json();
  if (data.message) {
    throw new Error(`Failed to extract streaming data: ${data.message}`);
  }
  return data as ExtractedStreamingData;
}
