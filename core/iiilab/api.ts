import { env } from '../env';

import { encryptGFooter } from './encryption';
import { ExtractedStreamingData } from './types';

export async function extractStreamingData(url: string) {
  if (env.mock) {
    return {
      text: '2nd try #shorts',
      medias: [
        {
          media_type: 'video',
          resource_url:
            'https://redirector.googlevideo.com/videoplayback?expire=1766396157&ei=nbxIaebAIemWvdIP8JnrmAM&ip=80.187.122.104&id=o-APb-0SP9BZR53oePnFWE_B88sGxI6ZfpAh6o25Wf8xAq&itag=18&source=youtube&requiressl=yes&xpc=EgVo2aDSNQ%3D%3D&cps=1&met=1766374557%2C&mh=P6&mm=31%2C26&mn=sn-4g5ednr7%2Csn-h0jelnez&ms=au%2Conr&mv=m&mvi=2&pl=26&rms=au%2Cau&initcwndbps=2970000&bui=AYUSA3BjZdqP5HQwDd4_wYri6p02ZLHQs-ZdYbtL2mK3DJ9ghJqIFQwIkb5x5WUQ7lAzvR08eM39QYuN&spc=wH4Qq_nN6HUoQeLtU96u&vprv=1&svpuc=1&mime=video%2Fmp4&rqh=1&gir=yes&clen=2888424&ratebypass=yes&dur=29.376&lmt=1766324597814490&mt=1766374158&fvip=4&fexp=51552689%2C51565116%2C51565682%2C51580968&c=ANDROID&txp=6300224&sparams=expire%2Cei%2Cip%2Cid%2Citag%2Csource%2Crequiressl%2Cxpc%2Cbui%2Cspc%2Cvprv%2Csvpuc%2Cmime%2Crqh%2Cgir%2Cclen%2Cratebypass%2Cdur%2Clmt&sig=AJfQdSswRQIgf7pi7XBLvslFjIzkhIhqXBcqOKXrQkoptqxElZkBbswCIQCdNGSDEAZ_Jny_Xp8DCm5_-TCJM9PB7jNO5zI3VZbCLg%3D%3D&lsparams=cps%2Cmet%2Cmh%2Cmm%2Cmn%2Cms%2Cmv%2Cmvi%2Cpl%2Crms%2Cinitcwndbps&lsig=APaTxxMwRQIgMcqJ564aSlUiDXCT7o8DR2iYHQ3Xubc-QWiV8vNSJocCIQDkv9kEKsfcCCHBmLqRTOA6kOa1Q-KfdvEH-nNnngnRXw%3D%3D',
          preview_url:
            'https://i.ytimg.com/vi/5-9kHIBAWWw/sd2.jpg?sqp=-oaymwEoCIAFEOAD8quKqQMcGADwAQH4AbYIgAKAD4oCDAgAEAEYQyBPKGUwDw==&rs=AOn4CLAPUun6hUBJNkLVWY5bXPPP_r3CPQ',
          formats: [
            {
              title: '2nd try #shorts',
              original_url: '',
              quality: 1080,
              quality_note: '1080p',
              video_url: '/video.mp4',
              audio_url: '/audio.mp4',
            },
          ],
        },
      ],
      overseas: 1,
    } as ExtractedStreamingData;
  }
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
