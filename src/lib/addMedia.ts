"use server";

import getCollection, { MEDIA_COLLECTION } from "@/db";

// returns "" if it saved, otherwise a short error
// image, source, and externalId can be "" when someone just types a book or game
export default async function addMedia(
  title: string,
  type: string,
  image: string,
  source: string,
  externalId: string,
  userId: string,
): Promise<string> {
  if (userId.trim() === "") {
    return "sign in first";
  }

  if (title.trim() === "") {
    return "title cant be empty";
  }

  if (type !== "movie" && type !== "tv" && type !== "book" && type !== "game") {
    return "type has to be movie, tv, book, or game";
  }

  const media = await getCollection(MEDIA_COLLECTION);

  // dont save the same tmdb id twice
  if (externalId !== "") {
    const existing = await media.findOne({
      externalId: externalId,
      type: type,
      userId: userId,
    });
    if (existing) {
      return "thats already in the library";
    }
  }

  const res = await media.insertOne({
    title: title.trim(),
    type: type,
    source: source,
    externalId: externalId,
    image: image,
    status: "want",
    rank: 0,
    plannedDate: "",
    notes: "",
    userId: userId,
  });

  if (!res.acknowledged) {
    return "could not save";
  }

  return "";
}
