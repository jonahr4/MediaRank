"use client";

import { useEffect, useState } from "react";
import styled from "styled-components";
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup } from "firebase/auth";
import addMedia from "@/lib/addMedia";
import getFirebaseApp from "@/lib/firebase";

// discover
// owner: jonah
// poster rows come from /api/browse. typing a title still uses /api/poster.
// click a poster to save it. books and games are still just a typed title.

type Hit = {
    title: string;
    externalId: string;
    image: string;
};

const genres = [
    { id: "28", name: "Action" },
    { id: "35", name: "Comedy" },
    { id: "18", name: "Drama" },
    { id: "27", name: "Horror" },
    { id: "878", name: "Science Fiction" },
    { id: "16", name: "Animation" },
];

const Page = styled.section`
    width: 94%;
    max-width: 1100px;
    margin: 20px auto 48px;
`;

const SearchCard = styled.form`
    background-color: white;
    border: 1px solid #c5cfe8;
    border-radius: 24px;
    padding: 16px;
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
`;

const Field = styled.input`
    flex: 1;
    min-width: 180px;
    padding: 10px 12px;
    font-size: 16px;
    border: 1px solid #c5cfe8;
    border-radius: 20px;
`;

const Pick = styled.select`
    padding: 10px 12px;
    font-size: 16px;
    border: 1px solid #c5cfe8;
    border-radius: 20px;
    background-color: white;
`;

const Button = styled.button`
    background-color: #5a6fa8;
    color: white;
    border: none;
    border-radius: 20px;
    padding: 10px 16px;
`;

const Note = styled.p`
    margin-top: 12px;
    color: #444444;
`;

const RowTitle = styled.h2`
    margin-top: 22px;
    margin-bottom: 4px;
    font-size: 14px;
    letter-spacing: 1px;
    text-transform: uppercase;
    color: #3e4d73;
`;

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

const Pop = styled.div`
    width: 280px;
    background-color: white;
    border-radius: 18px;
    padding: 18px;
    text-align: center;
`;

const PopText = styled.p`
    margin-bottom: 14px;
`;

const Strip = styled.div`
    display: flex;
    gap: 14px;
    overflow-x: auto;
    padding: 8px 2px 8px;
`;

const PosterButton = styled.button`
    flex: 0 0 140px;
    padding: 0;
    border: none;
    background-color: transparent;
    text-align: left;
    color: #222222;
`;

const Poster = styled.img`
    width: 140px;
    height: 210px;
    object-fit: cover;
    border-radius: 16px;
    background-color: #d5dbe8;
`;

const PosterName = styled.p`
    margin-top: 6px;
    font-size: 14px;
    width: 140px;
`;

export default function Discover() {
    const [query, setQuery] = useState("");
    const [type, setType] = useState("movie");
    const [genre, setGenre] = useState("28");
    const [note, setNote] = useState("");
    const [hits, setHits] = useState<Hit[]>([]);
    const [popular, setPopular] = useState<Hit[]>([]);
    const [genreHits, setGenreHits] = useState<Hit[]>([]);
    const [uid, setUid] = useState("");
    const [needSignIn, setNeedSignIn] = useState(false);

    useEffect(() => {
        const auth = getAuth(getFirebaseApp());
        return onAuthStateChanged(auth, (user) => {
            setUid(user ? user.uid : "");
        });
    }, []);

    useEffect(() => {
        fetch("/api/browse?genre=popular")
            .then((res) => res.json())
            .then((data) => {
                if (data.error) {
                    setNote(data.error);
                    return;
                }
                setPopular(data.results || []);
            })
            .catch(() => setNote("could not load movies"));
    }, []);

    useEffect(() => {
        fetch("/api/browse?genre=" + encodeURIComponent(genre))
            .then((res) => res.json())
            .then((data) => {
                if (data.error) {
                    setNote(data.error);
                    return;
                }
                setGenreHits(data.results || []);
            })
            .catch(() => setNote("could not load that genre"));
    }, [genre]);

    function save(title: string, image: string, externalId: string, source: string, saveType: string) {
        if (uid === "") {
            setNeedSignIn(true);
            return;
        }
        setNote("");
        addMedia(title, saveType, image, source, externalId, uid)
            .then((message) => {
                if (message !== "") {
                    setNote(message);
                    return;
                }
                setNote("saved " + title);
                setQuery("");
            })
            .catch(() => {
                setNote("could not save");
            });
    }

    const genreName = genres.find((item) => item.id === genre)?.name || "Genre";

    function PosterRow({ items, saveType }: { items: Hit[]; saveType: string }) {
        return (
            <Strip>
                {items.map((hit) =>
                    <PosterButton
                        key={hit.externalId}
                        type="button"
                        onClick={() => save(hit.title, hit.image, hit.externalId, "tmdb", saveType)}
                    >
                        <Poster src={hit.image} alt={hit.title} />
                        <PosterName>{hit.title}</PosterName>
                    </PosterButton>
                )}
            </Strip>
        );
    }

    return (
        <Page>
            <SearchCard
                onSubmit={(event) => {
                    event.preventDefault();
                    setNote("");
                    setHits([]);

                    if (type === "book" || type === "game") {
                        save(query.trim(), "", "", "", type);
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
                        .catch(() => setNote("search failed"));
                }}
            >
                <Pick
                    aria-label="type"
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
                    placeholder="search by title"
                    onChange={(e) => setQuery(e.target.value)}
                />
                <Pick
                    aria-label="genre"
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                >
                    {genres.map((item) =>
                        <option key={item.id} value={item.id}>{item.name}</option>
                    )}
                </Pick>
                <Button type="submit" disabled={query.trim() === ""}>
                    {type === "book" || type === "game" ? "Add" : "Search"}
                </Button>
            </SearchCard>

            {note !== "" && <Note>{note}</Note>}

            {hits.length > 0 && (
                <>
                    <RowTitle>Search</RowTitle>
                    <PosterRow items={hits} saveType={type} />
                </>
            )}

            <RowTitle>Popular</RowTitle>
            <PosterRow items={popular} saveType="movie" />

            <RowTitle>{genreName}</RowTitle>
            <PosterRow items={genreHits} saveType="movie" />

            {needSignIn && (
                <Shade onClick={() => setNeedSignIn(false)}>
                    <Pop onClick={(event) => event.stopPropagation()}>
                        <PopText>Sign in first, then you can add this.</PopText>
                        <Button
                            type="button"
                            onClick={() => {
                                const auth = getAuth(getFirebaseApp());
                                const provider = new GoogleAuthProvider();
                                signInWithPopup(auth, provider)
                                    .then(() => setNeedSignIn(false))
                                    .catch(() => setNote("sign in failed"));
                            }}
                        >
                            Sign in
                        </Button>
                    </Pop>
                </Shade>
            )}
        </Page>
    );
}
