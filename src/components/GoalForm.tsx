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
    gap: 8px;
    margin-top: 12px;
`;

const NumberField = styled.input`
    width: 80px;
    padding: 8px;
    font-size: 16px;
`;

const Pick = styled.select`
    padding: 8px;
    font-size: 16px;
`;

const Button = styled.button`
    background-color: #5a6fa8;
    color: white;
    border: none;
    padding: 8px 16px;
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
                <label htmlFor="goal-target">I want to finish</label>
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
                <label htmlFor="goal-year">in</label>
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