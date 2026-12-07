"use server";

import { ObjectId } from "mongodb";
import getCollection, { MEDIA_COLLECTION } from "@/db";

// owner: Christian
// sets plannedDate on one media row for the calendar page.
// date is "yyyy-mm-dd", or "" to take it off the calendar.
// only touches a row that belongs to this user.
// returns "" if it saved, otherwise a short error

export default async function setPlannedDate(
  id: string,
  date: string,
  userId: string,
): Promise<string> {
  if (userId.trim() === "") {
    return "sign in first";
  }

  if (!ObjectId.isValid(id)) {
    return "bad item id";
  }

  if (date !== "" && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return "date has to look like yyyy-mm-dd";
  }

  const media = await getCollection(MEDIA_COLLECTION);
  const res = await media.updateOne(
    { _id: new ObjectId(id), userId: userId },
    { $set: { plannedDate: date } },
  );

  if (res.matchedCount !== 1) {
    return "could not find that item";
  }

  return "";
}
