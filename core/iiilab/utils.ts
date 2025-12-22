import { MediaFormat, MediaInfo, VideoInfo } from './types';

export function findBestQualityVideoFormat(medias: MediaInfo[]) {
  const video = medias.find(
    (media: { media_type: string }) => media.media_type === 'video'
  ) as VideoInfo | undefined;
  if (!video) {
    return null;
  }
  return video.formats.find(
    (format) => format.audio_url && format.video_url
  ) as MediaFormat & { audio_url: string; video_url: string };
}
