"use server"

// owner: Bryan A
// saves a goal for a firebase user to look into the goals collection
// return "" if it saved, if not will return an error to send to the FE

import getCollection, {GOALS_COLLECTION} from "@/db";

export default async function addGoal(
    type: string,
    target: number,
    year: number,
    userId: string,
): Promise<string> {

    // edge-case checks
    if(userId.trim() === ""){
        return "Please Sign in first";
    }

    if(type !== "movie" && type !== "tv" && type !== "book" && type !== "game") {
        return "Invalid Type"
    }

    if(!Number.isInteger(target) || target < 1) {
        return "Target has to be a whole number at least 1";
    }

    if (!Number.isInteger(year) || year < 2000) {
        return "pick a real year";
    }

    const goals = await getCollection(GOALS_COLLECTION);

    const existing = await goals.findOne({
        type: type,
        year: year,
        userId: userId,
    });

    if(existing) {
        return "You already have a goal for this type this year"
    }

    const res = await goals.insertOne({
        type: type,
        target: target,
        year: year,
        userId: userId,
    });

    if(!res.acknowledged){
        return "Error Saving"
    }

    return "";
}