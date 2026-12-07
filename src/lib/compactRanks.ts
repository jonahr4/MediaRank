import getCollection, { MEDIA_COLLECTION } from "@/db";

// owner: Nawaf
// keeps rank numbers clean for one user:
// - only "done" items can hold a rank. anything else goes back to 0.
// - ranked "done" items get renumbered 1..n in their current order, so
//   deleting an item or un-finishing it does not leave a gap like 1, 2, 4.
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

  const fixes = [];
  for (let i = 0; i < ranked.length; i++) {
    if (ranked[i].rank !== i + 1) {
      fixes.push({
        updateOne: {
          filter: { _id: ranked[i]._id, userId: userId },
          update: { $set: { rank: i + 1 } },
        },
      });
    }
  }

  if (fixes.length > 0) {
    await media.bulkWrite(fixes);
  }
}
