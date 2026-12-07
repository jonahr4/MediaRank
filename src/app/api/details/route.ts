import mediaDetails from "@/lib/mediaDetails";

// popup info for one title. summary plus cast, authors, or developers
// owner: jonah

export async function GET(request: Request) {
  const url = new URL(request.url);
  const type = url.searchParams.get("type") || "";
  const id = url.searchParams.get("id") || "";

  if (id.trim() === "") {
    return Response.json({ error: "missing id" });
  }

  try {
    const detail = await mediaDetails(type, id);
    return Response.json({ error: "", detail: detail });
  } catch (e) {
    let message = "could not load info";
    if (e instanceof Error) {
      message = e.message.replace(/api_key=[^&\s]+/g, "api_key=***");
    }
    return Response.json({ error: message });
  }
}
