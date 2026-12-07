"use client";

import styled from "styled-components";

// goal help
// owner: Bryan A
// a small pop-up that explains different components on the screen to the user

const HelpButton = styled.button`
    width: 24px;
    height: 24px;
    margin-left: 8px;
    border-radius: 50%;
    border: none;
    background-color: #5a6fa8;
    color: white;
    font-weight: bold;
    cursor: pointer;
    anchor-name: --goal-help;
`;

const Box = styled.div`
    position-anchor: --goal-help;
    inset: auto;
    top: anchor(bottom);
    left: anchor(left);
    margin: 8px 0 0 0;
    width: 280px;
    padding: 16px;
    border: none;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.25);
`;

const Line = styled.p`
    margin-top: 6px;
`;

export default function GoalHelp() {
    return (
        <>
            <HelpButton type="button" aria-label="how goals work" popoverTarget="goal-help">
                ?
            </HelpButton>
            <Box id="goal-help" popover="auto">
                <strong>How goals work</strong>
                <Line>Pick a type and how many media you want to finish in that given year.</Line>
                <Line>Anything marked done in your library will count toward it.</Line>
                <Line>Finishing a goal earns target × 10 points.</Line>
            </Box>
        </>
    );
}
