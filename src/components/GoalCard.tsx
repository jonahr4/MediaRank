"use client";

import styled from "styled-components";
import { Goal } from "@/types";

// goal card
// owner: Bryan A
// Each single card shows on goal with a progress bar and a nice message

type Props = {
    goal: Goal;
    done: number;
}

const Card = styled.div`
    background-color: #f7f8fb;
    border: 1px solid #c5cfe8;
    border-radius: 14px;
    padding: 12px;
    margin-top: 10px;
`;

const Track = styled.div`
    background-color: #e0e0e0;
    border-radius: 8px;
    height: 10px;
    margin: 8px 0;
    overflow: hidden;
`;

const Fill = styled.div<{ $percent: number }>`
    background-color: #5a6fa8;
    height: 100%;
    width: ${(props) => props.$percent}%;
`;

const Message = styled.p`
    font-style: italic;
`;

const typeNames: Record<string, string> = {
    movie: "movies",
    tv: "shows",
    book: "books",
    game: "games",
};

// hard-coded messages based on how close they are (in the future this could be an LLM call but due to cost saving its hard coded)
function getMessage(done: number, target: number): string {
    if (done >= target) {
        return "Goal complete! Great Work!";
    }
    if (done === 0) {
        return "Just getting started. You got this!";
    }
    if (target - done === 1) {
        return "1 more to go!";
    }
    if (done / target >= 0.5) {
        return "Halfway there, keep going!";
    }
    return "Nice start, keep it up!";
}

export default function GoalCard({ goal, done }: Props) {
    // cap this at 100
    const percent = Math.min(100, Math.round((done / goal.target) * 100));
    const complete = done >= goal.target;

    return (
        <Card>
            <strong>
                {typeNames[goal.type]} in {goal.year}: {Math.min(done, goal.target)} / {goal.target}
            </strong>
            <Track>
                <Fill $percent={percent} />
            </Track>
            <Message>{getMessage(done, goal.target)}</Message>
            {/* only finished goals give points*/}
            {complete && <p>+{goal.target * 10} points</p>}
        </Card>
    );
}