import getAllMedia from "@/lib/getAllMedia";
import deleteMedia from "@/lib/deleteMedia";

// library lookup and delete
// owner: Ayoub Yassine
// returns the signed-in user's media rows as json.
// the server page cannot read the firebase uid, so the client sends it after sign-in.
// delete removes one row, only if it belongs to that user.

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

export async function DELETE(request: Request) {
  const url = new URL(request.url);
  const id = url.searchParams.get("id") || "";
  const userId = url.searchParams.get("userId") || "";

  if (id.trim() === "" || userId.trim() === "") {
    return Response.json({ error: "sign in first" });
  }

  try {
    const deleted = await deleteMedia(id, userId);
    if (!deleted) {
      return Response.json({ error: "could not find that item" });
    }
    return Response.json({ error: "" });
  } catch (e) {
    let message = "could not delete item";
    if (e instanceof Error) {
      message = e.message;
    }
    return Response.json({ error: message });
  }
}
