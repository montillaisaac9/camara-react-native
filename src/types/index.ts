export type ViewMode = 'camera' | 'gallery';

export type MediaItem = {
  id: string;
  uri: string;
  creationTime: number;
  mediaType: 'video' | 'photo';
  duration?: number;
};

export const SAVED_MEDIA_KEY = '@saved_media_list';

