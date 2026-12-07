"use client";

import { useEffect, useState } from "react";
import styled from "styled-components";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import addMedia from "@/lib/addMedia";
import getFirebaseApp from "@/lib/firebase";

// discover
// owner: jonah
// movie and tv go through /api/poster so the tmdb key is not in the browser.
// a book or a game is just a title. saving needs a firebase uid.

type Hit = {
    title: string;
    externalId: string;
    image: string;
};

const Box = styled.section`
    width: 80vw;
    margin: 24px auto;
    background-color: #d7e3f8;
    padding: 16px;
`;

const Field = styled.input`
    display: block;
    width: 100%;
    margin: 8px 0;
    padding: 8px;
    font-size: 16px;
`;

const Pick = styled.select`
    display: block;
    margin-top: 8px;
    padding: 8px;
    font-size: 16px;
`;

const Button = styled.button`
    background-color: #5a6fa8;
    color: white;
    border: none;
    padding: 8px 16px;
    margin-top: 8px;
`;

const Note = styled.p`
    margin-top: 12px;
`;

const Row = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: 12px;
`;

const Poster = styled.img`
    width: 60px;
    height: 90px;
    object-fit: cover;
    background-color: #cccccc;
`;

export default function Discover() {
    const [query, setQuery] = useState("");
    const [type, setType] = useState("movie");
    const [note, setNote] = useState("");
    const [hits, setHits] = useState<Hit[]>([]);
    const [uid, setUid] = useState("");

    useEffect(() => {
        const auth = getAuth(getFirebaseApp());
        return onAuthStateChanged(auth, (user) => {
            setUid(user ? user.uid : "");
        });
    }, []);

    function save(title: string, image: string, externalId: string, source: string) {
        if (uid === "") {
            setNote("sign in first");
            return;
        }
        setNote("");
        addMedia(title, type, image, source, externalId, uid)
            .then((message) => {
                if (message !== "") {
                    setNote(message);
                    return;
                }
                setNote("saved " + title);
                setQuery("");
                setHits([]);
            })
            .catch(() => {
                setNote("could not save");
            });
    }

    return (
        <Box>
            <h2>Discover</h2>
            <p>search for a movie or show, or type a book or game, then add it.</p>
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    setNote("");
                    setHits([]);

                    // books and games dont have tmdb. save the typed title
                    if (type === "book" || type === "game") {
                        save(query.trim(), "", "", "");
                        return;
                    }

                    fetch("/api/poster?title=" + encodeURIComponent(query.trim()) + "&type=" + type)
                        .then((res) => res.json())
                        .then((data) => {
                            if (data.error) {
                                setNote(data.error);
                                return;
                            }
                            if (!data.results || data.results.length === 0) {
                                setNote("nothing found");
                                return;
                            }
                            setHits(data.results);
                        })
                        .catch(() => {
                            setNote("search failed");
                        });
                }}
            >
                <Pick
                    value={type}
                    onChange={(e) => {
                        setType(e.target.value);
                        setHits([]);
                    }}
                >
                    <option value="movie">movie</option>
                    <option value="tv">tv</option>
                    <option value="book">book</option>
                    <option value="game">game</option>
                </Pick>
                <Field
                    value={query}
                    placeholder="title"
                    onChange={(e) => setQuery(e.target.value)}
                />
                <Button type="submit" disabled={query.trim() === ""}>
                    {type === "book" || type === "game" ? "Add" : "Search"}
                </Button>
            </form>

            {hits.map((hit) =>
                <Row key={hit.externalId}>
                    {hit.image !== "" && <Poster src={hit.image} alt={hit.title} />}
                    <p>{hit.title}</p>
                    <Button
                        type="button"
                        onClick={() => save(hit.title, hit.image, hit.externalId, "tmdb")}
                    >
                        Add
                    </Button>
                </Row>
            )}

            {note !== "" && <Note>{note}</Note>}
            <Note>movie and tv posters come from TMDB.</Note>
        </Box>
    );
}
