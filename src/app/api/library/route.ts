import getAllMedia from "@/lib/getAllMedia";
import deleteMedia from "@/lib/deleteMedia";
import updateMediaStatus from "@/lib/updateMediaStatus";

// library lookup, delete, and status updates
// owner: Ayoub Yassine
// returns the signed-in user's media rows as json.
// the server page cannot read the firebase uid, so the client sends it after sign-in.
// delete removes one row, only if it belongs to that user.
// patch sets one row's status, only if it belongs to that user.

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

export async function PATCH(request: Request) {
  const url = new URL(request.url);
  const id = url.searchParams.get("id") || "";
  const userId = url.searchParams.get("userId") || "";
  const status = url.searchParams.get("status") || "";

  if (id.trim() === "" || userId.trim() === "" || status.trim() === "") {
    return Response.json({ error: "sign in first" });
  }

  try {
    const updated = await updateMediaStatus(id, userId, status);
    if (!updated) {
      return Response.json({ error: "could not update that item" });
    }
    return Response.json({ error: "" });
  } catch (e) {
    let message = "could not update item";
    if (e instanceof Error) {
      message = e.message;
    }
    return Response.json({ error: message });
  }
}
