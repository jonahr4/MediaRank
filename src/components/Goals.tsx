"use client";

import { useEffect, useState } from "react";
import styled from "styled-components";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import getFirebaseApp from "@/lib/firebase";
import getAllGoals from "@/lib/getAllGoals";
import { Goal } from "@/types";
import GoalForm from "@/components/GoalForm";
import GoalCard from "@/components/GoalCard";
import countDone from "@/lib/countDone";
import GoalHelp from "./GoalHelp";

// goals
// owner: Bryan A
// parent comp for goal page, shows user goals. GoalForm adds a goal while Goal Card shows one

const Box = styled.section`
    width: 90%;
    max-width: 860px;
    margin: 24px auto 40px;
    background-color: white;
    border: 1px solid #c5cfe8;
    border-radius: 18px;
    padding: 18px;
`;

const Note = styled.p`
    margin-top: 10px;
`;

const Points = styled.div`
    margin-top: 10px;
`;

export default function Goals() {
    const [uid, setUid] = useState("");
    const [goals, setGoals] = useState<Goal[]>([]);
    const [note, setNote] = useState("");
    // object of finished content
    const [done, setDone] = useState<Record<string, number>>({});

    // gets users goals and counts from mongo and populates state
    function loadGoals(id: string) {
        getAllGoals(id)
            .then((list) => setGoals(list))
            .catch(() => setNote("could not load goals"));
        countDone(id)
            .then((counts) => setDone(counts))
            .catch(() => setNote("could not load progress"));
    }

    //on load we watch to see if the user has changed
    useEffect(() => {
        const auth = getAuth(getFirebaseApp());
        return onAuthStateChanged(auth, (user) => {
            if (!user) {
                setUid("");
                setGoals([]);
                setDone({});
                return;
            }
            setUid(user.uid);
            loadGoals(user.uid);
        });
    }, []);

    // a finished goal will be worth 10 times the target so bigger goals earn more
    const points = goals
        .filter((goal) => (done[goal.type] ?? 0) >= goal.target)
        .reduce((total, goal) => total + goal.target * 10, 0);

    return (
        <Box>
            <h2>Goals</h2>
            {/* Check if user is sign in and show points*/}
            {uid !== "" && <Points>You have {points} points <GoalHelp /></Points>}
            {/* Check if user is sign in */}
            {uid === "" ? (
                <Note>sign in to set goals.</Note>
            ) : (
                <GoalForm uid={uid} onAdded={() => loadGoals(uid)}/>
            )}

            {note !== "" && <Note>{note}</Note>}

            {/* Loop through loaded goals and show each on in a card */}
            {goals.map((goal) => (
                <GoalCard key={goal.id} goal={goal} done={done[goal.type] ?? 0} />
            ))}
        </Box>
    );
}
