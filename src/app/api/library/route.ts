import getAllMedia from "@/lib/getAllMedia";

// library lookup
// owner: Ayoub Yassine
// returns the signed-in user's media rows as json.
// the server page cannot read the firebase uid, so the client sends it after sign-in.

export async function GET(request: Request) {
  const url = new URL(request.url);
  const userId = url.searchParams.get("userId") || "";

  if (userId.trim() === "") {
    return Response.json({ error: "sign in first", items: [] });
  }

  try {
    const items = await getAllMedia(userId);
    return Response.json({ error: "", items: items });
  } catch (e) {
    let message = "could not load library";
    if (e instanceof Error) {
      message = e.message;
    }
    return Response.json({ error: message, items: [] });
  }
}
