export interface Project {
  id: string;
  userId: string;
  name: string;
  audioUrl?: string; // Or video url
  backgroundUrl?: string;
  isAnimatedBackground?: boolean;
  verses: Verses[];
  surahName?: string;
  ayahRange?: string;
  createdAt: number;
  updatedAt: number;
}

export type Verses = {
  text: string;
  startTime: number;
  endTime: number;
};

