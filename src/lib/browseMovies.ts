import type { PosterHit } from "@/lib/searchPoster";

// genre "popular" is the popular list. anything else is a tmdb genre id
export default async function browseMovies(genre: string): Promise<PosterHit[]> {
  const key = process.env.TMDB_API_KEY;
  if (!key) {
    throw new Error("missing TMDB_API_KEY. add it to .env.local");
  }

  let url = "https://api.themoviedb.org/3/movie/popular?api_key=" + key;
  if (genre !== "popular") {
    url =
      "https://api.themoviedb.org/3/discover/movie?api_key=" +
      key +
      "&with_genres=" +
      encodeURIComponent(genre) +
      "&sort_by=popularity.desc";
  }

  const response = await fetch(url, { cache: "no-store" });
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
    if (!row.title || !row.poster_path) {
      continue;
    }
    hits.push({
      title: row.title,
      externalId: "" + row.id,
      image: "https://image.tmdb.org/t/p/w342" + row.poster_path,
    });
  }

  return hits;
}
