"use client";

import { useEffect, useState } from "react";
import styled from "styled-components";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import getFirebaseApp from "@/lib/firebase";
import getAllGoals from "@/lib/getAllGoals";
import { Goal } from "@/types";
import GoalForm from "@/components/GoalForm";
import GoalCard from "@/components/GoalCard";

// goals
// owner: Bryan A
// parent comp for goal page, shows user goals. GoalForm adds a goal while Goal Card shows one

const Box = styled.section`
    width: 78vw;
    margin: 24px auto;
    background-color: #d7e3f8;
    padding: 18px;
`;

const Note = styled.p`
    margin-top: 10px;
`;

export default function Goals() {
    const [uid, setUid] = useState("");
    const [goals, setGoals] = useState<Goal[]>([]);
    const [note, setNote] = useState("");

    // gets users goals from mongo and populates state
    function loadGoals(id: string) {
        getAllGoals(id)
            .then((list) => setGoals(list))
            .catch(() => setNote("could not load goals"));
    }

    //on load we watch to see if the user has changed
    useEffect(() => {
        const auth = getAuth(getFirebaseApp());
        return onAuthStateChanged(auth, (user) => {
            if (!user) {
                setUid("");
                setGoals([]);
                return;
            }
            setUid(user.uid);
            loadGoals(user.uid);
        });
    }, []);

    return (
        <Box>
            <h2>Goals</h2>
            {/* Check if user is sign in */}
            {uid === "" ? (
                <Note>sign in to set goals.</Note>
            ) : (
                <GoalForm uid={uid} onAdded={() => loadGoals(uid)}/>
            )}

            {note !== "" && <Note>{note}</Note>}

            {/* Loop through loaded goals and show each on in a card */}
            {goals.map((goal) => (
                <GoalCard key={goal.id} goal={goal} />
            ))}
        </Box>
    );
}
