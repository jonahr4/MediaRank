"use server"

// owner: Bryan A
// loads every goal for one firebase user

import getCollection, {GOALS_COLLECTION} from "@/db";
import { Goal } from "@/types";

export default async function getAllGoals(
    userId: string
): Promise<Goal[]>{
    // user is not signed in reject request
    if (userId.trim() === "") {
        return [];
    }

    const goals = await getCollection(GOALS_COLLECTION);

    // we want to filter form newest goal first
    const data = await goals.find({
        userId: userId,
    }).sort({ year: -1}).toArray();

    const list: Goal[] = data.map((goal) =>({
        id: goal._id.toHexString(),
        userId: goal.userId,
        type: goal.type,
        target: goal.target,
        year: goal.year,
    }));

    return list;
}