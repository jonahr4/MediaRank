import type { PosterHit } from "@/lib/searchPoster";

export default async function searchBooks(title: string): Promise<PosterHit[]> {
  const response = await fetch(
    "https://openlibrary.org/search.json?limit=12&fields=key,title,cover_i&q=" +
      encodeURIComponent(title),
    { cache: "no-store" },
  );
  if (!response.ok) {
    throw new Error("open library is down (" + response.status + ")");
  }

  const json = await response.json();
  const rows = Array.isArray(json.docs) ? json.docs : [];
  const hits: PosterHit[] = [];

  for (let i = 0; i < rows.length && hits.length < 12; i++) {
    const row = rows[i];
    if (!row.title || !row.cover_i || !row.key) {
      continue;
    }
    hits.push({
      title: row.title,
      externalId: String(row.key).replace("/works/", ""),
      image: "https://covers.openlibrary.org/b/id/" + row.cover_i + "-M.jpg?default=false",
    });
  }

  return hits;
}
