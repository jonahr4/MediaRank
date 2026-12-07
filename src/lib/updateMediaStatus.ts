import { ObjectId } from "mongodb";
import getCollection, { MEDIA_COLLECTION } from "@/db";
import compactRanks from "@/lib/compactRanks";

// sets one media row's status, only if it belongs to the signed-in user.
// returns true if a row was found and updated.
// leaving "done" drops the rank, and the rest of the ranks close the gap.
export default async function updateMediaStatus(
  id: string,
  userId: string,
  status: string,
): Promise<boolean> {
  if (status !== "want" && status !== "doing" && status !== "done") {
    return false;
  }
  if (!ObjectId.isValid(id)) {
    return false;
  }

  const media = await getCollection(MEDIA_COLLECTION);
  const res = await media.updateOne(
    { _id: new ObjectId(id), userId: userId },
    { $set: { status: status } },
  );
  if (res.matchedCount !== 1) {
    return false;
  }

  await compactRanks(userId);
  return true;
}
