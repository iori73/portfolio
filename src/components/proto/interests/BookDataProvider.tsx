'use client';
// Hands the Books data read on the server (live Notion, or null → the snapshot) to the pictures before they render.
// Set during render so the server HTML and the browser draw the same books.
import { SNAPSHOT_DATA, setBookData, type BookData } from './data/books';

export default function BookDataProvider({ data, children }: { data: BookData | null; children: React.ReactNode }) {
  setBookData(data ?? SNAPSHOT_DATA);
  return <>{children}</>;
}
