import getCollection, { MEDIA_COLLECTION } from "@/db";

// owner: Nawaf
// keeps rank numbers clean for one user:
// - only "done" items can hold a rank. anything else goes back to 0.
// - each type (movie, tv, book) has its own 1..n. ranked "done" items of a type
//   get renumbered in their current order, so deleting an item or un-finishing
//   it does not leave a gap like 1, 2, 4.
// call this after a status change or a delete. safe to call any time.

export default async function compactRanks(userId: string): Promise<void> {
  if (userId.trim() === "") {
    return;
  }

  const media = await getCollection(MEDIA_COLLECTION);

  // you can only rank what you finished
  await media.updateMany(
    { userId: userId, status: { $ne: "done" }, rank: { $ne: 0 } },
    { $set: { rank: 0 } },
  );

  const ranked = await media
    .find({ userId: userId, status: "done", rank: { $gt: 0 } })
    .sort({ rank: 1 })
    .toArray();

  // next number to hand out, per type
  const nextRank: Record<string, number> = {};
  const fixes = [];
  for (const row of ranked) {
    const want = (nextRank[row.type] ?? 0) + 1;
    nextRank[row.type] = want;
    if (row.rank !== want) {
      fixes.push({
        updateOne: {
          filter: { _id: row._id, userId: userId },
          update: { $set: { rank: want } },
        },
      });
    }
  }

  if (fixes.length > 0) {
    await media.bulkWrite(fixes);
  }
}
