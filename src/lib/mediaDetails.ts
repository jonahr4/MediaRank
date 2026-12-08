// one shape for the details popup. people means cast or authors

export type MediaDetail = {
  title: string;
  image: string;
  summary: string;
  people: string;
  peopleLabel: string;
  rating: string;
};

function plain(text: string): string {
  const cleaned = text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (cleaned.length > 320) {
    return cleaned.slice(0, 320) + "...";
  }
  return cleaned;
}

async function tmdbDetail(kind: "movie" | "tv", id: string): Promise<MediaDetail> {
  const key = process.env.TMDB_API_KEY;
  if (!key) {
    throw new Error("missing TMDB_API_KEY. add it to .env.local");
  }

  const infoRes = await fetch(
    "https://api.themoviedb.org/3/" + kind + "/" + id + "?api_key=" + key,
    { cache: "no-store" },
  );
  const creditRes = await fetch(
    "https://api.themoviedb.org/3/" + kind + "/" + id + "/credits?api_key=" + key,
    { cache: "no-store" },
  );
  if (!infoRes.ok) {
    throw new Error("tmdb is down (" + infoRes.status + ")");
  }

  const info = await infoRes.json();
  const credits = creditRes.ok ? await creditRes.json() : { cast: [] };
  const names: string[] = [];
  const cast = Array.isArray(credits.cast) ? credits.cast : [];
  for (let i = 0; i < cast.length && names.length < 5; i++) {
    if (cast[i].name) {
      names.push(cast[i].name);
    }
  }

  let rating = "";
  if (typeof info.vote_average === "number" && info.vote_average > 0) {
    rating = info.vote_average.toFixed(1) + " / 10";
  }

  return {
    title: info.title || info.name || "",
    image: info.poster_path
      ? "https://image.tmdb.org/t/p/w342" + info.poster_path
      : "",
    summary: plain(info.overview || "No summary yet."),
    people: names.join(", "),
    peopleLabel: "Cast",
    rating: rating,
  };
}

async function bookDetail(id: string): Promise<MediaDetail> {
  const response = await fetch("https://openlibrary.org/works/" + id + ".json", {
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("open library is down (" + response.status + ")");
  }
  const info = await response.json();
  let summary = "No summary yet.";
  if (typeof info.description === "string") {
    summary = plain(info.description);
  } else if (info.description && info.description.value) {
    summary = plain(info.description.value);
  }

  const names: string[] = [];
  const authors = Array.isArray(info.authors) ? info.authors : [];
  for (let i = 0; i < authors.length && names.length < 3; i++) {
    const key = authors[i].author && authors[i].author.key;
    if (!key) {
      continue;
    }
    const authorRes = await fetch("https://openlibrary.org" + key + ".json", {
      cache: "no-store",
    });
    if (!authorRes.ok) {
      continue;
    }
    const author = await authorRes.json();
    if (author.name) {
      names.push(author.name);
    }
  }

  const coverId = Array.isArray(info.covers) ? info.covers[0] : 0;

  return {
    title: info.title || "",
    image: coverId ? "https://covers.openlibrary.org/b/id/" + coverId + "-M.jpg?default=false" : "",
    summary: summary,
    people: names.join(", "),
    peopleLabel: "Authors",
    rating: "",
  };
}

export default async function mediaDetails(
  type: string,
  id: string,
): Promise<MediaDetail> {
  if (type === "movie" || type === "tv") {
    return tmdbDetail(type, id);
  }
  if (type === "book") {
    return bookDetail(id);
  }
  throw new Error("unknown type");
}
