import { ObjectId } from "mongodb";
import getCollection, { MEDIA_COLLECTION } from "@/db";

// deletes one media row, only if it belongs to the signed-in user.
// returns true if a row was deleted.
export default async function deleteMedia(
  id: string,
  userId: string,
): Promise<boolean> {
  const media = await getCollection(MEDIA_COLLECTION);
  const res = await media.deleteOne({
    _id: new ObjectId(id),
    userId: userId,
  });
  return res.deletedCount === 1;
}
