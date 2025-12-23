export interface GenericMediaInfo<T extends 'audio' | 'video'> {
  media_type: T;
  resource_url: string;
  preview_url: string;
}

export interface MediaFormat {
  title: string;
  original_url: string;
  audio_url?: string;
  video_url?: string;
  quality: number;
  quality_note: string;
}

export interface AudioInfo extends GenericMediaInfo<'audio'> {}

export interface VideoInfo extends GenericMediaInfo<'video'> {
  formats: MediaFormat[];
}

export type MediaInfo = AudioInfo | VideoInfo;

export interface ExtractedStreamingData {
  text: string;
  medias: MediaInfo[];
}
