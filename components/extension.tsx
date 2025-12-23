import { findBestQualityVideoFormat, MediaFormat } from '@/core/iiilab';
import { MediaDownloader } from '@/core/downloading';

import { DownloadIcon } from './download-icon';
import { useLocation } from 'react-use';
import { getLegalFileName } from '@/core/utils/naming';

export function Extension() {
  const [status, setStatus] = useState<
    'idle' | 'extracting' | 'downloading' | 'processing' | 'completed' | 'error'
  >('idle');
  const [visible, setVisible] = useState(false);
  const handleDownload = useCallback(async () => {
    let url = location.href!;
    if (url.startsWith('http://localhost')) {
      url = 'https://www.youtube.com/shorts/5-9kHIBAWWw';
    }
    setStatus('extracting');
    const { text, medias } = await extractStreamingData(url);
    const format = findBestQualityVideoFormat(medias);
    if (format) {
      format.title = text;
      format.original_url = url;
      try {
        downloadFiles(format);
        setStatus('completed');
      } catch (error) {
        console.error('Download failed:', error);
        setStatus('error');
      } finally {
      }
    }
  }, []);
  const children = useMemo(() => {
    switch (status) {
      case 'idle':
        return '下载';
      case 'error':
        return '下载失败';
      case 'completed':
        return '已下载';
      case 'extracting':
        return '提取中...';
      case 'processing':
        return '处理中';
    }
  }, [status]);

  const location = useLocation();
  useEffect(() => {
    if (
      location.pathname === '/watch' ||
      location.pathname?.startsWith('/shorts')
    ) {
      setVisible(true);
    } else {
      setVisible(false);
    }
    setStatus('idle');
  }, [location]);

  return (
    <DownloadButton
      style={{
        width: status !== 'idle' ? 175 : undefined,
        overflow: 'hidden',
        display: visible ? '' : 'none',
      }}
      disabled={
        status !== 'idle' && status !== 'completed' && status !== 'error'
      }
      onClick={handleDownload}
    >
      <DownloadIcon />
      {children}
    </DownloadButton>
  );
}

async function extractStreamingData(url: string, options?: RequestInit) {
  const response = await browser.runtime.sendMessage({
    type: 'FUNCTION_CALL: extractStreamingData',
    url,
  });

  if (response.success) {
    return response.data;
  } else {
    throw new Error(response.error);
  }
}

function downloadFiles({ title, audio_url, video_url }: MediaFormat) {
  void downloadFile(audio_url!, getLegalFileName(title) + '-audio.mp4');
  void downloadFile(video_url!, getLegalFileName(title) + '.mp4');
}

async function downloadFile(url: string, filename: string) {
  await browser.runtime.sendMessage({
    type: 'DOWNLOAD',
    url,
    filename,
  });
}
