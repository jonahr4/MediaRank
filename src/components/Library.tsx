"use client";

import { useEffect, useState } from "react";
import styled from "styled-components";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import getFirebaseApp from "@/lib/firebase";
import { MediaItem } from "@/types";

// library
// owner: Ayoub Yassine
// this page should list everything in the media collection.
// call getAllMedia() from the page (server) and pass the array in as props.
// show title, type, status, and rank. the rank number comes from the rank page.
// planned dates belong on the calendar, goals belong on the goals page.
// note: the page cannot read the firebase uid, so this component fetches
// its own rows from /api/library after sign-in. that route calls getAllMedia.

const Box = styled.section`
  width: 80vw;
  margin: 24px auto;
  background-color: #d7e3f8;
  padding: 16px;
`;

const Line = styled.p`
  margin-top: 10px;
`;

const Item = styled.div`
  margin-top: 12px;
  padding: 12px;
  border: 1px solid #5a6fa8;
`;

export default function Library() {
  const [uid, setUid] = useState("");
  const [items, setItems] = useState<MediaItem[]>([]);
  const [note, setNote] = useState("");

  useEffect(() => {
    const auth = getAuth(getFirebaseApp());
    return onAuthStateChanged(auth, (user) => {
      if (!user) {
        setUid("");
        return;
      }
      setUid(user.uid);
      setNote("loading...");
    });
  }, []);

  useEffect(() => {
    if (uid === "") {
      return;
    }
    fetch("/api/library?userId=" + encodeURIComponent(uid))
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setNote(data.error);
          return;
        }
        setNote("");
        setItems(data.items);
      })
      .catch(() => {
        setNote("could not load library");
      });
  }, [uid]);

  // ranked items first, smaller rank number higher. rank 0 means not ranked yet.
  const sorted = [...items].sort((a, b) => {
    if (a.rank === 0 && b.rank === 0) {
      return 0;
    }
    if (a.rank === 0) {
      return 1;
    }
    if (b.rank === 0) {
      return -1;
    }
    return a.rank - b.rank;
  });

  // hide the old list after sign-out. the fetch effect reloads it on sign-in.
  const shown = uid === "" ? [] : sorted;

  return (
    <Box>
      <h2>Library</h2>
      {uid === "" && <Line>sign in to see your library.</Line>}
      {uid !== "" && note !== "" && <Line>{note}</Line>}
      {uid !== "" && note === "" && items.length === 0 && (
        <Line>nothing saved yet.</Line>
      )}
      {shown.map((item) => (
        <Item key={item.id}>
          <p>{item.title}</p>
          <p>{item.type}</p>
          <p>{item.status}</p>
          <p>{item.rank === 0 ? "not ranked yet" : "rank " + item.rank}</p>
        </Item>
      ))}
    </Box>
  );
}
