import { ObjectId } from "mongodb";
import getCollection, { MEDIA_COLLECTION } from "@/db";
import compactRanks from "@/lib/compactRanks";

// deletes one media row, only if it belongs to the signed-in user.
// returns true if a row was deleted. the ranks below it move up one.
export default async function deleteMedia(
  id: string,
  userId: string,
): Promise<boolean> {
  if (!ObjectId.isValid(id)) {
    return false;
  }
  const media = await getCollection(MEDIA_COLLECTION);
  const res = await media.deleteOne({
    _id: new ObjectId(id),
    userId: userId,
  });
  if (res.deletedCount !== 1) {
    return false;
  }

  await compactRanks(userId);
  return true;
}
