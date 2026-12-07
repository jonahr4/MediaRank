"use client";

import { useEffect, useState } from "react";
import styled from "styled-components";
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup } from "firebase/auth";
import addMedia from "@/lib/addMedia";
import getFirebaseApp from "@/lib/firebase";

// discover
// owner: jonah
// rows are movies by genre, plus tv and books.
// a click opens info. add happens from that box, not from the poster.

type Hit = {
    title: string;
    externalId: string;
    image: string;
};

type Detail = {
    type: string;
    externalId: string;
    title: string;
    image: string;
    summary: string;
    people: string;
    peopleLabel: string;
    rating: string;
};

type Saved = {
    externalId: string;
    type: string;
    rank: number;
};

const genres = [
    { id: "popular", name: "Popular movies" },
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

const DetailCard = styled.div`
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

const DetailPoster = styled.img`
    width: 140px;
    height: 210px;
    object-fit: cover;
    border-radius: 12px;
    background-color: #d5dbe8;
`;

const DetailText = styled.div`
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

function sourceFor(type: string): string {
    if (type === "book") {
        return "openlibrary";
    }
    return "tmdb";
}

function MediaRow({
    title,
    url,
    mediaType,
    onOpen,
}: {
    title: string;
    url: string;
    mediaType: string;
    onOpen: (hit: Hit, type: string) => void;
}) {
    const [items, setItems] = useState<Hit[]>([]);

    useEffect(() => {
        fetch(url)
            .then((res) => res.json())
            .then((data) => {
                if (!data.error) {
                    setItems(data.results || []);
                }
            })
            .catch(() => setItems([]));
    }, [url]);

    if (items.length === 0) {
        return null;
    }

    return (
        <>
            <RowTitle>{title}</RowTitle>
            <Strip>
                {items.map((hit) =>
                    <PosterButton
                        key={mediaType + hit.externalId}
                        type="button"
                        onClick={() => onOpen(hit, mediaType)}
                    >
                        <Poster src={hit.image} alt={hit.title} />
                        <PosterName>{hit.title}</PosterName>
                    </PosterButton>
                )}
            </Strip>
        </>
    );
}

export default function Discover() {
    const [query, setQuery] = useState("");
    const [type, setType] = useState("movie");
    const [note, setNote] = useState("");
    const [hits, setHits] = useState<Hit[]>([]);
    const [uid, setUid] = useState("");
    const [saved, setSaved] = useState<Saved[]>([]);
    const [needSignIn, setNeedSignIn] = useState(false);
    const [detail, setDetail] = useState<Detail | null>(null);

    useEffect(() => {
        const auth = getAuth(getFirebaseApp());
        return onAuthStateChanged(auth, (user) => {
            setUid(user ? user.uid : "");
        });
    }, []);

    useEffect(() => {
        if (uid === "") {
            setSaved([]);
            return;
        }
        fetch("/api/library?userId=" + encodeURIComponent(uid))
            .then((res) => res.json())
            .then((data) => {
                if (data.error || !data.items) {
                    return;
                }
                const list: Saved[] = [];
                for (let i = 0; i < data.items.length; i++) {
                    list.push({
                        externalId: data.items[i].externalId || "",
                        type: data.items[i].type,
                        rank: data.items[i].rank,
                    });
                }
                setSaved(list);
            })
            .catch(() => setSaved([]));
    }, [uid]);

    function onList(mediaType: string, externalId: string): Saved | null {
        for (let i = 0; i < saved.length; i++) {
            if (saved[i].type === mediaType && saved[i].externalId === externalId) {
                return saved[i];
            }
        }
        return null;
    }

    function openInfo(hit: Hit, mediaType: string) {
        setNote("");
        setDetail({
            type: mediaType,
            externalId: hit.externalId,
            title: hit.title,
            image: hit.image,
            summary: "loading...",
            people: "",
            peopleLabel: "",
            rating: "",
        });
        fetch("/api/details?type=" + mediaType + "&id=" + encodeURIComponent(hit.externalId))
            .then((res) => res.json())
            .then((data) => {
                if (data.error || !data.detail) {
                    setNote(data.error || "could not load info");
                    setDetail(null);
                    return;
                }
                setDetail({
                    type: mediaType,
                    externalId: hit.externalId,
                    title: data.detail.title || hit.title,
                    image: data.detail.image || hit.image,
                    summary: data.detail.summary,
                    people: data.detail.people,
                    peopleLabel: data.detail.peopleLabel,
                    rating: data.detail.rating,
                });
            })
            .catch(() => {
                setNote("could not load info");
                setDetail(null);
            });
    }

    function addCurrent() {
        if (!detail) {
            return;
        }
        if (uid === "") {
            setNeedSignIn(true);
            return;
        }
        addMedia(detail.title, detail.type, detail.image, sourceFor(detail.type), detail.externalId, uid)
            .then((message) => {
                if (message !== "") {
                    setNote(message);
                    return;
                }
                setSaved((current) => current.concat([{
                    externalId: detail.externalId,
                    type: detail.type,
                    rank: 0,
                }]));
            })
            .catch(() => setNote("could not save"));
    }

    const currentSaved = detail ? onList(detail.type, detail.externalId) : null;

    return (
        <Page>
            <SearchCard
                onSubmit={(event) => {
                    event.preventDefault();
                    setNote("");
                    setHits([]);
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
                    <option value="movie">MOVIE</option>
                    <option value="tv">TV</option>
                    <option value="book">BOOK</option>
                </Pick>
                <Field
                    value={query}
                    placeholder="search by title"
                    onChange={(e) => setQuery(e.target.value)}
                />
                <Button type="submit" disabled={query.trim() === ""}>
                    Search
                </Button>
            </SearchCard>

            {note !== "" && <Note>{note}</Note>}

            {hits.length > 0 && (
                <>
                    <RowTitle>Search</RowTitle>
                    <Strip>
                        {hits.map((hit) =>
                            <PosterButton
                                key={hit.externalId}
                                type="button"
                                onClick={() => openInfo(hit, type)}
                            >
                                <Poster src={hit.image} alt={hit.title} />
                                <PosterName>{hit.title}</PosterName>
                            </PosterButton>
                        )}
                    </Strip>
                </>
            )}

            {genres.map((genre) =>
                <MediaRow
                    key={genre.id}
                    title={genre.name}
                    url={"/api/browse?type=movie&genre=" + genre.id}
                    mediaType="movie"
                    onOpen={openInfo}
                />
            )}
            <MediaRow
                title="TV shows"
                url="/api/browse?type=tv"
                mediaType="tv"
                onOpen={openInfo}
            />
            <MediaRow
                title="Books"
                url="/api/browse?type=book"
                mediaType="book"
                onOpen={openInfo}
            />

            {detail && (
                <Shade onClick={() => setDetail(null)}>
                    <DetailCard onClick={(event) => event.stopPropagation()}>
                        {detail.image !== "" && <DetailPoster src={detail.image} alt={detail.title} />}
                        <DetailText>
                            <h2>{detail.title}</h2>
                            {detail.rating !== "" && <p>Rating {detail.rating}</p>}
                            {detail.people !== "" && (
                                <>
                                    <Label>{detail.peopleLabel}</Label>
                                    <p>{detail.people}</p>
                                </>
                            )}
                            <Label>Summary</Label>
                            <p>{detail.summary}</p>
                            {currentSaved ? (
                                <>
                                    <Note>On your list</Note>
                                    <p>
                                        {currentSaved.rank === 0
                                            ? "Not ranked yet"
                                            : "Rank " + currentSaved.rank}
                                    </p>
                                </>
                            ) : (
                                <Button type="button" onClick={addCurrent}>
                                    Add to list
                                </Button>
                            )}
                        </DetailText>
                    </DetailCard>
                </Shade>
            )}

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
