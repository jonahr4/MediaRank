import browseMovies from "@/lib/browseMovies";

// rows for the discover page
// owner: jonah
// genre=popular or a tmdb genre id. posters only, not the whole payload

export async function GET(request: Request) {
  const url = new URL(request.url);
  const genre = url.searchParams.get("genre") || "popular";

  try {
    const results = await browseMovies(genre);
    return Response.json({ error: "", results: results });
  } catch (e) {
    let message = "could not load movies";
    if (e instanceof Error) {
      message = e.message.replace(/api_key=[^&\s]+/g, "api_key=***");
    }
    return Response.json({ error: message, results: [] });
  }
}
