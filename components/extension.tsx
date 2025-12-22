import { extractStreamingData } from '@/core/iiilab/api';
import { DownloadIcon } from './download-icon';
import { findBestQualityVideoFormat } from '@/core/iiilab/utils';

export function Extension() {
  const handleDownload = useCallback(async () => {
    const { text, medias } = await extractStreamingData(location.href);
    const format = findBestQualityVideoFormat(medias);
    if (format) {
    }
  }, []);
  return (
    <DownloadButton onClick={handleDownload}>
      <DownloadIcon />
      <span>下载</span>
    </DownloadButton>
  );
}
