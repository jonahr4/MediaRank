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
  display: flex;
  gap: 12px;
  align-items: flex-start;
  margin-top: 12px;
  padding: 16px;
  background-color: white;
  border: 1px solid #5a6fa8;
  border-radius: 8px;
`;

const Poster = styled.img`
  width: 60px;
  height: 90px;
  object-fit: cover;
  background-color: #cccccc;
`;

const Content = styled.div`
  flex: 1;
`;

const DeleteButton = styled.button`
  background-color: white;
  color: #5a6fa8;
  border: 1px solid #5a6fa8;
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 13px;
`;

const Title = styled.p`
  margin: 0;
  font-size: 20px;
  font-weight: 700;
`;

const Pills = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 10px;
`;

const TypePill = styled.span`
  background-color: #5a6fa8;
  color: white;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 13px;
  text-transform: uppercase;
`;

const StatusSelect = styled.select`
  background-color: white;
  color: #5a6fa8;
  border: 1px solid #5a6fa8;
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 13px;
`;

const RankLine = styled.p`
  margin: 10px 0 0;
  font-size: 14px;
`;

// status words are short on purpose: want means saved to do later,
// doing means started, done means finished.
function statusText(type: string, status: string): string {
  if (status === "want") {
    if (type === "book") return "Want to read";
    if (type === "game") return "Want to play";
    return "Want to watch";
  }
  if (status === "doing") {
    if (type === "book") return "Reading";
    if (type === "game") return "Playing";
    return "Watching";
  }
  if (type === "book") return "Read";
  if (type === "game") return "Played";
  return "Watched";
}

export default function Library() {
  const [uid, setUid] = useState("");
  const [items, setItems] = useState<MediaItem[]>([]);
  const [note, setNote] = useState("");
  const [confirmingId, setConfirmingId] = useState("");

  useEffect(() => {
    const auth = getAuth(getFirebaseApp());
    return onAuthStateChanged(auth, (user) => {
      if (!user) {
        setUid("");
        setConfirmingId("");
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
    fetch("/api/library?userId=" + uid)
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

  // sets one row's status, then updates it in the list.
  function updateStatus(id: string, status: string) {
    fetch(
      "/api/library?id=" + id + "&userId=" + uid + "&status=" + status,
      { method: "PATCH" },
    )
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setNote(data.error);
          return;
        }
        setItems((current) => {
          const next: MediaItem[] = [];
          for (let i = 0; i < current.length; i++) {
            if (current[i].id === id) {
              next.push({ ...current[i], status: status });
            } else {
              next.push(current[i]);
            }
          }
          return next;
        });
      })
      .catch(() => {
        setNote("could not update item");
      });
  }

  // removes one row, then drops it from the list.
  function removeItem(id: string) {
    fetch("/api/library?id=" + id + "&userId=" + uid, { method: "DELETE" })
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setNote(data.error);
          return;
        }
        setItems((current) => {
          const next: MediaItem[] = [];
          for (let i = 0; i < current.length; i++) {
            if (current[i].id !== id) {
              next.push(current[i]);
            }
          }
          return next;
        });
      })
      .catch(() => {
        setNote("could not delete item");
      });
  }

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
          {item.image !== "" && (
            <Poster src={item.image} alt={item.title} />
          )}
          <Content>
            <Title>{item.title}</Title>
            <Pills>
              <TypePill>{item.type}</TypePill>
              <StatusSelect
                value={item.status}
                onChange={(e) => updateStatus(item.id, e.target.value)}
              >
                <option value="want">
                  {statusText(item.type, "want")}
                </option>
                <option value="doing">
                  {statusText(item.type, "doing")}
                </option>
                <option value="done">
                  {statusText(item.type, "done")}
                </option>
              </StatusSelect>
            </Pills>
            <RankLine>
              {item.rank === 0 ? "Not ranked yet" : "Rank " + item.rank}
            </RankLine>
          </Content>
          <DeleteButton
            type="button"
            onClick={() => {
              if (confirmingId === item.id) {
                setConfirmingId("");
                removeItem(item.id);
              } else {
                setConfirmingId(item.id);
              }
            }}
          >
            {confirmingId === item.id ? "Sure?" : "Delete"}
          </DeleteButton>
        </Item>
      ))}
    </Box>
  );
}
