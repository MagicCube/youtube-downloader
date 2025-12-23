import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';

export async function mergeAudioVideo(
  {
    videoFile,
    audioFile,
  }: { videoFile: FileSystemFileHandle; audioFile: FileSystemFileHandle },
  onProgress?: (progress: number) => void
): Promise<void> {
  const ffmpeg = new FFmpeg();
  ffmpeg.on('log', ({ message }) => {
    console.log('[FFmpeg]', message);
  });
  if (onProgress) {
    ffmpeg.on('progress', ({ progress }) => {
      onProgress(Math.round(progress * 100));
    });
  }
  const baseURL =
    'https://cdn.jsdelivr.net/npm/@ffmpeg/core-mt@0.12.10/dist/umd';
  console.info('Loading FFmpeg...');
  await ffmpeg.load({
    coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
  });
  console.info('Loaded');
}
