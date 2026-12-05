export type StoryMoment = { id: string; date: string; title: string; text: string; image: string; caption: string };
export type FaqEntry = { id: string; question: string; answer: string; visible: boolean };
export type VenueDetails = { title?: string; date?: string; image?: string; notes?: string; parking?: string; accessibility?: string; recommendations?: string };

export function moveEntry<T>(entries: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (index < 0 || index >= entries.length || target < 0 || target >= entries.length) return entries;
  const next = [...entries];
  const entry = next[index];
  const other = next[target];
  if (entry === undefined || other === undefined) return entries;
  next[index] = other;
  next[target] = entry;
  return next;
}

export const publishedFaq = (entries: FaqEntry[]) => entries.filter(entry => entry.visible && entry.question.trim() && entry.answer.trim());
export const publishedMoments = (entries: StoryMoment[]) => entries.filter(entry => entry.title.trim());
export function venueMaps(place: string, address: string) {
  const destination = [place.trim(), address.trim()].filter(Boolean).join(", ");
  if (!destination) return null;
  const query = encodeURIComponent(destination);
  return { embed: `https://www.google.com/maps?q=${query}&output=embed`, directions: `https://www.google.com/maps/dir/?api=1&destination=${query}` };
}