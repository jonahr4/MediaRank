// server only. the tmdb key stays in .env.local
// lecture 12: dont call this from the browser

export type PosterHit = {
  title: string;
  externalId: string;
  image: string;
};

export default async function searchPoster(
  title: string,
  type: string,
): Promise<PosterHit[]> {
  const key = process.env.TMDB_API_KEY;
  if (!key) {
    throw new Error("missing TMDB_API_KEY. add it to .env.local");
  }

  const kind = type === "tv" ? "tv" : "movie";
  const url =
    "https://api.themoviedb.org/3/search/" +
    kind +
    "?api_key=" +
    key +
    "&query=" +
    encodeURIComponent(title);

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
    const name = type === "tv" ? row.name : row.title;
    if (!name) {
      continue;
    }

    let image = "";
    if (row.poster_path) {
      image = "https://image.tmdb.org/t/p/w500" + row.poster_path;
    }

    hits.push({
      title: name,
      externalId: "" + row.id,
      image: image,
    });
  }

  return hits;
}
