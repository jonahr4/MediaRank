import browseBooks from "@/lib/browseBooks";
import browseMovies from "@/lib/browseMovies";
import browseShows from "@/lib/browseShows";

// rows for discover. type is movie, tv, or book
// owner: jonah

export async function GET(request: Request) {
  const url = new URL(request.url);
  const type = url.searchParams.get("type") || "movie";
  const genre = url.searchParams.get("genre") || "popular";

  try {
    let results;
    if (type === "tv") {
      results = await browseShows();
    } else if (type === "book") {
      results = await browseBooks();
    } else {
      results = await browseMovies(genre);
    }
    return Response.json({ error: "", results: results });
  } catch (e) {
    let message = "could not load that row";
    if (e instanceof Error) {
      message = e.message.replace(/api_key=[^&\s]+/g, "api_key=***");
    }
    return Response.json({ error: message, results: [] });
  }
}
