"use client";

import styled from "styled-components";
import { Goal } from "@/types";

// goal card
// owner: Bryan A
// Each single card shows on goal

type Props = {
    goal: Goal;
}

const Card = styled.div`
    background-color: white;
    padding: 12px;
    margin-top: 10px;
`;

export default function GoalCard({ goal }: Props) {
    return (
        <Card>
            {goal.target} {goal.type} in {goal.year}
        </Card>
    );
}