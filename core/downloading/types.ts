export interface DownloadProgress {
  overall: {
    loaded: number;
    total: number;
    percentage: number;
  };
  video: {
    loaded: number;
    total: number;
    percentage: number;
    status: 'pending' | 'downloading' | 'completed' | 'error';
  };
  audio: {
    loaded: number;
    total: number;
    percentage: number;
    status: 'pending' | 'downloading' | 'completed' | 'error';
  };
}

export interface DownloadResult {
  videoFile: FileSystemFileHandle;
  audioFile: FileSystemFileHandle;
  videoPath: string;
  audioPath: string;
  videoSize: number;
  audioSize: number;
}

export type ProgressCallback = (progress: DownloadProgress) => void;
