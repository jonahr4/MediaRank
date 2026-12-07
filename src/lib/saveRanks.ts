"use server";

import { ObjectId } from "mongodb";
import getCollection, { MEDIA_COLLECTION } from "@/db";

// owner: Christian
// writes rank numbers back onto media rows after a swipe places an item.
// only touches rows that belong to this user.
// returns "" if it saved, otherwise a short error

export type RankUpdate = {
  id: string;
  rank: number;
};

export default async function saveRanks(
  updates: RankUpdate[],
  userId: string,
): Promise<string> {
  if (userId.trim() === "") {
    return "sign in first";
  }

  if (updates.length === 0) {
    return "";
  }

  for (const u of updates) {
    if (!ObjectId.isValid(u.id)) {
      return "bad item id";
    }
    if (!Number.isInteger(u.rank) || u.rank < 0) {
      return "rank has to be a whole number";
    }
  }

  const media = await getCollection(MEDIA_COLLECTION);

  const res = await media.bulkWrite(
    updates.map((u) => ({
      updateOne: {
        filter: { _id: new ObjectId(u.id), userId: userId },
        update: { $set: { rank: u.rank } },
      },
    })),
  );

  if (!res.isOk()) {
    return "could not save ranks";
  }

  return "";
}
