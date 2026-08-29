export type Gallery = {
  id: string;
  title: string;
  shotOn: string;
  publishedAt: string | null;
  _count?: {
    photos: number;
    galleryLink: number;
  };
};
