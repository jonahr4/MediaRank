import searchBooks from "@/lib/searchBooks";
import searchPoster from "@/lib/searchPoster";

// search for discover. movie and tv use tmdb. books use open library
// owner: jonah

export async function GET(request: Request) {
  const url = new URL(request.url);
  const title = url.searchParams.get("title") || "";
  const type = url.searchParams.get("type") || "movie";

  if (title.trim() === "") {
    return Response.json({ error: "title cant be empty", results: [] });
  }

  try {
    let results;
    if (type === "book") {
      results = await searchBooks(title.trim());
    } else if (type === "tv" || type === "movie") {
      results = await searchPoster(title.trim(), type);
    } else {
      return Response.json({ error: "unknown type", results: [] });
    }
    return Response.json({ error: "", results: results });
  } catch (e) {
    let message = "search failed";
    if (e instanceof Error) {
      message = e.message.replace(/api_key=[^&\s]+/g, "api_key=***");
    }
    return Response.json({ error: message, results: [] });
  }
}
