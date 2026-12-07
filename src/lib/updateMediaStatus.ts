import { ObjectId } from "mongodb";
import getCollection, { MEDIA_COLLECTION } from "@/db";

// sets one media row's status, only if it belongs to the signed-in user.
// returns true if a row was found and updated.
export default async function updateMediaStatus(
  id: string,
  userId: string,
  status: string,
): Promise<boolean> {
  if (status !== "want" && status !== "doing" && status !== "done") {
    return false;
  }

  const media = await getCollection(MEDIA_COLLECTION);
  const res = await media.updateOne(
    { _id: new ObjectId(id), userId: userId },
    { $set: { status: status } },
  );
  return res.matchedCount === 1;
}
