import type { PosterHit } from "@/lib/searchPoster";

function cover(id: number): string {
  return "https://covers.openlibrary.org/b/id/" + id + "-M.jpg?default=false";
}

// a shelf of fiction covers. no api key
export default async function browseBooks(): Promise<PosterHit[]> {
  const response = await fetch(
    "https://openlibrary.org/subjects/fiction.json?limit=12",
    { cache: "no-store" },
  );
  if (!response.ok) {
    throw new Error("open library is down (" + response.status + ")");
  }

  const json = await response.json();
  const rows = Array.isArray(json.works) ? json.works : [];
  const hits: PosterHit[] = [];

  for (let i = 0; i < rows.length && hits.length < 12; i++) {
    const row = rows[i];
    if (!row.title || !row.cover_id || !row.key) {
      continue;
    }
    hits.push({
      title: row.title,
      externalId: String(row.key).replace("/works/", ""),
      image: cover(row.cover_id),
    });
  }

  return hits;
}
