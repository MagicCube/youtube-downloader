import { MediaFormat } from '../iiilab';
import { getLegalFileName } from '../utils/naming';

import { DownloadProgress, DownloadResult, ProgressCallback } from './types';

export class MediaDownloader {
  private root: FileSystemDirectoryHandle | null = null;

  private async init() {
    this.root = await navigator.storage.getDirectory();
  }

  async download(
    mediaFormat: MediaFormat,
    progressCallback: ProgressCallback,
    errorCallback?: (error: Error) => void
  ): Promise<DownloadResult> {
    const { video_url: videoURL, audio_url: audioURL } = mediaFormat;
    if (!videoURL || !audioURL) {
      throw new Error('Invalid media format. Audio or video URL is missing.');
    }

    if (!this.root) {
      await this.init();
    }

    const progress: DownloadProgress = {
      overall: { loaded: 0, total: 0, percentage: 0 },
      video: { loaded: 0, total: 0, percentage: 0, status: 'pending' },
      audio: { loaded: 0, total: 0, percentage: 0, status: 'pending' },
    };

    const [videoSize, audioSize] = await Promise.all([
      this.getContentLength(videoURL),
      this.getContentLength(audioURL),
    ]);

    progress.overall.total = videoSize + audioSize;
    progress.video.total = videoSize;
    progress.audio.total = audioSize;

    const timestamp = Date.now();
    const dateString = new Date(timestamp).toISOString().slice(5, 10);
    const videoFileName = `yt-${dateString}-${getLegalFileName(
      mediaFormat.title
    )}.mp4`;
    const audioFileName = `yt-${dateString}-${getLegalFileName(
      mediaFormat.title
    )}-audio.mp4`;

    const [videoFileHandle, audioFileHandle] = await Promise.all([
      this.root!.getFileHandle(videoFileName, { create: true }),
      this.root!.getFileHandle(audioFileName, { create: true }),
    ]);

    const [videoResult, audioResult] = await Promise.all([
      this.downloadFile(videoURL, videoFileHandle, (loaded) => {
        progress.video.loaded = loaded;
        progress.video.percentage = (loaded / videoSize) * 100;
        progress.video.status =
          loaded === videoSize ? 'completed' : 'downloading';
        this.updateOverallProgress(progress, progressCallback);
      }),
      this.downloadFile(audioURL, audioFileHandle, (loaded) => {
        progress.audio.loaded = loaded;
        progress.audio.percentage = (loaded / audioSize) * 100;
        progress.audio.status =
          loaded === audioSize ? 'completed' : 'downloading';
        this.updateOverallProgress(progress, progressCallback);
      }),
    ]);

    return {
      videoFile: videoFileHandle,
      audioFile: audioFileHandle,
      videoPath: videoFileName,
      audioPath: audioFileName,
      videoSize: videoResult.size,
      audioSize: audioResult.size,
    };
  }

  private async getContentLength(url: string): Promise<number> {
    const response = await fetch(url, {
      method: 'HEAD',
      credentials: 'include',
      mode: 'cors',
    });
    const length = response.headers.get('Content-Length');
    return length ? parseInt(length, 10) : 0;
  }

  private async downloadFile(
    url: string,
    fileHandle: FileSystemFileHandle,
    onProgress: (loaded: number) => void
  ): Promise<{ size: number }> {
    const response = await fetch(url, {
      credentials: 'include',
      mode: 'cors',
    });

    if (!response.ok) {
      throw new Error(`Failed to download: ${response.statusText}`);
    }

    const reader = response.body!.getReader();
    const writable = await fileHandle.createWritable();

    let loaded = 0;
    const chunks: Uint8Array[] = [];

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        loaded += value.length;
        onProgress(loaded);
        await writable.write(value);
      }
      await writable.close();
      return { size: loaded };
    } catch (error) {
      await writable.abort();
      throw error;
    }
  }

  private updateOverallProgress(
    progress: DownloadProgress,
    callback: ProgressCallback
  ) {
    progress.overall.loaded = progress.video.loaded + progress.audio.loaded;
    progress.overall.percentage =
      (progress.overall.loaded / progress.overall.total) * 100;

    callback({ ...progress });
  }

  async readFile(fileName: string): Promise<File> {
    if (!this.root) {
      await this.init();
    }

    const fileHandle = await this.root!.getFileHandle(fileName);
    return await fileHandle.getFile();
  }

  async deleteFile(fileName: string): Promise<void> {
    if (!this.root) {
      await this.init();
    }

    await this.root!.removeEntry(fileName);
  }

  async listFiles(): Promise<string[]> {
    if (!this.root) {
      await this.init();
    }

    const files: string[] = [];
    for await (const entry of this.root!.values()) {
      if (entry.kind === 'file') {
        files.push(entry.name);
      }
    }
    return files;
  }
}
