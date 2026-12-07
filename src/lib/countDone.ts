"use server";

// owner: Bryan A
// counts how many media are finished
// returns an object to a goal can update its progress

import getCollection, {MEDIA_COLLECTION} from "@/db";

export default async function countDone(
    userId: string,
): Promise<Record<string, number>> {
    // dont return anything if they are not signed in
    if (userId.trim() === "") {
        return {};
    }

    const media = await getCollection(MEDIA_COLLECTION);

    // only show this users finished media
    const data = await media.find({
        userId: userId,
        status: "done",
    }).toArray();

    // simple map of type and number of finished content
    const counts: Record<string, number> = {};
    for (const item of data) {
        counts[item.type] = (counts[item.type] ?? 0) + 1;
    }

    return counts
}