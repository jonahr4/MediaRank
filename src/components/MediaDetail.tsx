"use client";

import { useEffect, useState } from "react";
import styled from "styled-components";

// the info box from discover. calendar uses the same one.
// owner: jonah
// poster, summary, and cast/authors. the button under it is passed in
// so each page can add or mark watched.

type Props = {
    type: string;
    externalId: string;
    title: string;
    image: string;
    onClose: () => void;
    children: React.ReactNode;
};

const Shade = styled.div`
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(34, 34, 34, 0.35);
    display: flex;
    align-items: center;
    justify-content: center;
`;

const Card = styled.div`
    width: 90%;
    max-width: 560px;
    max-height: 80vh;
    overflow-y: auto;
    background-color: white;
    border-radius: 18px;
    padding: 16px;
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
`;

const Poster = styled.img`
    width: 140px;
    height: 210px;
    object-fit: cover;
    border-radius: 12px;
    background-color: #d5dbe8;
`;

const Text = styled.div`
    flex: 1;
    min-width: 200px;
`;

const Label = styled.p`
    margin-top: 10px;
    font-size: 12px;
    letter-spacing: 1px;
    text-transform: uppercase;
    color: #5a6fa8;
`;

export default function MediaDetail({
    type,
    externalId,
    title,
    image,
    onClose,
    children,
}: Props) {
    const [summary, setSummary] = useState("loading...");
    const [people, setPeople] = useState("");
    const [peopleLabel, setPeopleLabel] = useState("");
    const [rating, setRating] = useState("");
    const [poster, setPoster] = useState(image);
    const [name, setName] = useState(title);

    useEffect(() => {
        setSummary("loading...");
        fetch("/api/details?type=" + type + "&id=" + encodeURIComponent(externalId))
            .then((res) => res.json())
            .then((data) => {
                if (data.error || !data.detail) {
                    setSummary(data.error || "could not load info");
                    return;
                }
                setName(data.detail.title || title);
                setPoster(data.detail.image || image);
                setSummary(data.detail.summary);
                setPeople(data.detail.people);
                setPeopleLabel(data.detail.peopleLabel);
                setRating(data.detail.rating);
            })
            .catch(() => setSummary("could not load info"));
    }, [type, externalId, title, image]);

    return (
        <Shade onClick={onClose}>
            <Card onClick={(event) => event.stopPropagation()}>
                {poster !== "" && <Poster src={poster} alt={name} />}
                <Text>
                    <h2>{name}</h2>
                    {rating !== "" && <p>Rating {rating}</p>}
                    {people !== "" && (
                        <>
                            <Label>{peopleLabel}</Label>
                            <p>{people}</p>
                        </>
                    )}
                    <Label>Summary</Label>
                    <p>{summary}</p>
                    {children}
                </Text>
            </Card>
        </Shade>
    );
}
