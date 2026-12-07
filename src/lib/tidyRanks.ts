"use server";

import compactRanks from "@/lib/compactRanks";

// owner: Nawaf
// the rank page calls this before it loads, so rows ranked before the
// "only done items get a rank" rule are cleaned up. returns "" or an error.
export default async function tidyRanks(userId: string): Promise<string> {
  if (userId.trim() === "") {
    return "sign in first";
  }
  try {
    await compactRanks(userId);
    return "";
  } catch {
    return "could not tidy ranks";
  }
}
