import {
  extractStreamingData,
  findBestQualityVideoFormat,
  MediaFormat,
} from '@/core/iiilab';
import { MediaDownloader } from '@/core/downloading';

import { DownloadIcon } from './download-icon';
import { useLocation } from 'react-use';

export function Extension() {
  const [status, setStatus] = useState<
    'idle' | 'extracting' | 'downloading' | 'processing' | 'completed' | 'error'
  >('idle');
  const [visible, setVisible] = useState(false);
  const [currentMediaFormat, setCurrentMediaFormat] =
    useState<MediaFormat | null>(null);
  const [downloadingProgress, setDownloadingProgress] = useState(0);
  const handleDownload = useCallback(async () => {
    setCurrentMediaFormat(null);
    setDownloadingProgress(0);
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
      setCurrentMediaFormat(format);
      const downloader = new MediaDownloader();
      try {
        setStatus('downloading');
        const result = await downloader.download(format, (progress) => {
          setDownloadingProgress(progress.overall.percentage);
        });
        await downloadFiles(result);
        setStatus('completed');
      } catch (error) {
        console.error('Download failed:', error);
        setStatus('error');
      } finally {
        setDownloadingProgress(0);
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
      case 'downloading':
        return (
          <div style={{ whiteSpace: 'nowrap' }}>
            <span>下载中</span>
            <span
              style={{
                display: 'inline-block',
                width: '3.5em',
                fontFamily: 'Monaco',
                textAlign: 'right',
                whiteSpace: 'nowrap',
              }}
            >
              {downloadingProgress.toFixed(1) + '%'}
            </span>
          </div>
        );
      case 'processing':
        return '处理中';
    }
  }, [status, downloadingProgress]);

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
    setDownloadingProgress(0);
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

async function downloadFiles({
  audioFile,
  videoFile,
}: {
  audioFile: FileSystemFileHandle;
  videoFile: FileSystemFileHandle;
}) {
  await downloadFile(audioFile);
  await downloadFile(videoFile);
}

async function downloadFile(fileHandle: FileSystemFileHandle) {
  const file = await fileHandle.getFile();
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
