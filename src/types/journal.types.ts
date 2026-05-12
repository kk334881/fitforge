export interface JournalEntry {
  id: string;
  userId: string;
  sessionId?: string;
  date: string;
  title?: string;
  body?: string;
  mood?: 1 | 2 | 3 | 4 | 5;
  createdAt: string;
  updatedAt: string;
}

export interface JournalPhoto {
  id: string;
  entryId?: string;
  sessionId?: string;
  localPath: string;
  tags: string[];
  takenAt: string;
}
