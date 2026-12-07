import type { PosterHit } from "@/lib/searchPoster";

// popular tv row. same poster shape as movies
export default async function browseShows(): Promise<PosterHit[]> {
  const key = process.env.TMDB_API_KEY;
  if (!key) {
    throw new Error("missing TMDB_API_KEY. add it to .env.local");
  }

  const response = await fetch(
    "https://api.themoviedb.org/3/tv/popular?api_key=" + key,
    { cache: "no-store" },
  );
  if (response.status === 401) {
    throw new Error("bad TMDB key");
  }
  if (!response.ok) {
    throw new Error("tmdb is down (" + response.status + ")");
  }

  const json = await response.json();
  const rows = Array.isArray(json.results) ? json.results : [];
  const hits: PosterHit[] = [];

  for (let i = 0; i < rows.length && hits.length < 12; i++) {
    const row = rows[i];
    if (!row.name || !row.poster_path) {
      continue;
    }
    hits.push({
      title: row.name,
      externalId: "" + row.id,
      image: "https://image.tmdb.org/t/p/w342" + row.poster_path,
    });
  }

  return hits;
}
