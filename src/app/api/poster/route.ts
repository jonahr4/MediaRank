import searchPoster from "@/lib/searchPoster";

// poster lookup for discover
// owner: jonah
// only movie and tv. returns a few titles plus a poster url, not the whole tmdb payload

export async function GET(request: Request) {
  const url = new URL(request.url);
  const title = url.searchParams.get("title") || "";
  const type = url.searchParams.get("type") || "";

  if (title.trim() === "") {
    return Response.json({ error: "title cant be empty", results: [] });
  }

  if (type !== "movie" && type !== "tv") {
    return Response.json({
      error: "poster search is only for movie and tv",
      results: [],
    });
  }

  try {
    const results = await searchPoster(title.trim(), type);
    return Response.json({ error: "", results: results });
  } catch (e) {
    let message = "search failed";
    if (e instanceof Error) {
      message = e.message.replace(/api_key=[^&\s]+/g, "api_key=***");
    }
    return Response.json({ error: message, results: [] });
  }
}
