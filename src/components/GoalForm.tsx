"use client";

import { useState } from "react";
import styled from "styled-components";
import addGoal from "@/lib/addGoal";

// The Goal Form
// owner: Bryan A
// This is the form comp that will save the users goal

type Props = {
    uid: string;
    onAdded: () => void;
};

const Form = styled.form`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin-top: 12px;
    padding: 16px 20px;
    background-color: white;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    font-size: 18px;
`;

const Label = styled.label`
    font-weight: bold;
    color: #333333;
`;

const NumberField = styled.input`
    width: 80px;
    padding: 8px 10px;
    font-size: 18px;
    text-align: center;
    border: 2px solid #c5cfe8;
    border-radius: 8px;
    &:focus {
        outline: none;
        border-color: #5a6fa8;
    }
`;

// plain dropdown with the browser's normal arrow
const Pick = styled.select`
    padding: 8px 10px;
    font-size: 18px;
    border: 2px solid #c5cfe8;
    border-radius: 8px;
    background-color: white;
    cursor: pointer;

    &:focus {
        outline: none;
        border-color: #5a6fa8;
    }
`;

const Button = styled.button`
    margin-left: auto;
    background-color: #5a6fa8;
    color: white;
    border: none;
    border-radius: 8px;
    padding: 10px 20px;
    font-size: 16px;
    font-weight: bold;
    cursor: pointer;

    /* darker on hover, slightly pressed on click */
    &:hover {
        background-color: #46588a;
    }
    &:active {
        transform: scale(0.97);
    }
`;

const Note = styled.p`
    margin-top: 10px;
`;

export default function GoalForm({
    uid,
    onAdded
}: Props) {
    // These will be the form inputs with the default values for each
    const [type, setType] = useState("movie");
    const [target, setTarget] = useState(5);
    const [year, setYear] = useState(new Date().getFullYear());

    // This will show the error message
    const [note, setNote] = useState("");

    function handleSubmit(e : React.SubmitEvent<HTMLFormElement>) {
        // stop the browser from reloading the page on submit
        e.preventDefault();
        setNote("");

        addGoal(type, target, year, uid).then((message) => {
            if (message !== "") {
                //This means we got an error
                setNote(message)
                return;
            }
            setNote("Goal Added")
            onAdded();
        }).catch(() => setNote("could not save"));
    }

    return (
        <>
            <Form onSubmit={handleSubmit}>
                <Label htmlFor="goal-target">I want to finish</Label>
                <NumberField
                    id="goal-target"
                    type="number"
                    min={1}
                    value={target}
                    onChange={(e) => setTarget(Number(e.target.value))}
                />
                <Pick
                    aria-label="type"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                >
                    <option value="movie">movies</option>
                    <option value="tv">shows</option>
                    <option value="book">books</option>
                    <option value="game">games</option>
                </Pick>
                <Label htmlFor="goal-year">in</Label>
                <NumberField
                    id="goal-year"
                    type="number"
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                />
                <Button type="submit">Add goal</Button>
            </Form>
            {note !== "" && <Note>{note}</Note>}
        </>
    )
}