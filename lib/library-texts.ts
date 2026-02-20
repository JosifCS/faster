export type LibraryText = {
  id: string;
  title: string;
  wordCount: number;
  progressPercent: number;
};

export const libraryTexts: LibraryText[] = [
  {
    id: "1",
    title: "Example Document",
    wordCount: 42,
    progressPercent: 75,
  },
];

export function getLibraryTextById(id: string): LibraryText | undefined {
  return libraryTexts.find((text) => text.id === id);
}
