import getCollection, { MEDIA_COLLECTION } from "@/db";
import { MediaItem } from "@/types";

// pass the signed-in uid so one person does not see someone else's list
export default async function getAllMedia(userId: string): Promise<MediaItem[]> {
  const media = await getCollection(MEDIA_COLLECTION);
  const data = await media.find({ userId: userId }).toArray();

  const items: MediaItem[] = data.map((item) => ({
    id: item._id.toHexString(),
    title: item.title,
    type: item.type,
    source: item.source,
    externalId: item.externalId,
    image: item.image,
    status: item.status,
    rank: item.rank,
    plannedDate: item.plannedDate,
    notes: item.notes,
    userId: item.userId || "",
  }));

  return items;
}
