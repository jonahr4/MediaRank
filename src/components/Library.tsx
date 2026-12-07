"use client";

import { useEffect, useState } from "react";
import styled from "styled-components";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import getFirebaseApp from "@/lib/firebase";
import { MediaItem } from "@/types";
import LibraryFilters, { filterItems } from "@/components/LibraryFilters";
import RankBadge, { typeName } from "@/components/RankBadge";

// library
// owner: Ayoub Yassine
// this page should list everything in the media collection.
// call getAllMedia() from the page (server) and pass the array in as props.
// show title, type, status, and rank. the rank number comes from the rank page.
// planned dates belong on the calendar, goals belong on the goals page.
// status + rank wiring (Nawaf): the filter rows are LibraryFilters and the rank line is
// RankBadge (both Nawaf). the list is grouped by type, since each type is its own
// ranked list, and it reloads after a status change or delete so rank numbers stay right.

const Box = styled.section`
  width: 90%;
  max-width: 860px;
  margin: 24px auto 40px;
  background-color: white;
  border: 1px solid #c5cfe8;
  border-radius: 18px;
  padding: 18px;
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
  background-color: #f7f8fb;
  border: 1px solid #c5cfe8;
  border-radius: 14px;
`;

const Poster = styled.img`
  width: 60px;
  height: 90px;
  object-fit: cover;
  border-radius: 10px;
  background-color: #d5dbe8;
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

const GroupTitle = styled.h3`
  margin: 20px 0 0;
  font-size: 16px;
  color: #3e4d73;
`;

// same order the rank page uses
const TYPE_ORDER = ["movie", "tv", "book"];

// want means saved to do later, doing means started, done means finished.
function statusText(type: string, status: string): string {
  if (status === "want") {
    if (type === "book") return "Want to read";
    return "Want to watch";
  }
  if (status === "doing") {
    if (type === "book") return "Reading";
    return "Watching";
  }
  if (type === "book") return "Read";
  return "Watched";
}

export default function Library() {
  const [uid, setUid] = useState("");
  const [items, setItems] = useState<MediaItem[]>([]);
  const [note, setNote] = useState("");
  const [confirmingId, setConfirmingId] = useState("");
  const [filter, setFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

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

  // gets the list from the server. used on sign-in and after a change,
  // because a status change or delete can renumber other items' ranks.
  function load(userId: string) {
    fetch("/api/library?userId=" + encodeURIComponent(userId))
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
  }

  useEffect(() => {
    if (uid === "") {
      return;
    }
    load(uid);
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
        // ranks may have shifted on the server
        load(uid);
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
        // the ranks below it moved up one
        load(uid);
      })
      .catch(() => {
        setNote("could not delete item");
      });
  }

  // grouped by type (movies, shows, books), since each type has its own 1..n.
  // inside a type: ranked items first, smaller rank number higher. 0 = not ranked.
  function typeOrder(type: string): number {
    const i = TYPE_ORDER.indexOf(type);
    return i === -1 ? TYPE_ORDER.length : i;
  }

  const sorted = [...items].sort((a, b) => {
    if (a.type !== b.type) {
      return typeOrder(a.type) - typeOrder(b.type);
    }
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
  const shown = uid === "" ? [] : filterItems(sorted, filter, typeFilter);

  return (
    <Box>
      <h2>Library</h2>
      {uid === "" && <Line>sign in to see your library.</Line>}
      {uid !== "" && note !== "" && <Line>{note}</Line>}
      {uid !== "" && note === "" && items.length === 0 && (
        <Line>nothing saved yet.</Line>
      )}
      {uid !== "" && items.length > 0 && (
        <LibraryFilters
          items={items}
          status={filter}
          type={typeFilter}
          onStatusChange={setFilter}
          onTypeChange={setTypeFilter}
        />
      )}
      {uid !== "" && items.length > 0 && shown.length === 0 && (
        <Line>nothing here yet.</Line>
      )}
      {shown.map((item, i) => (
        <div key={item.id}>
          {(i === 0 || shown[i - 1].type !== item.type) && (
            <GroupTitle>{typeName(item.type)}</GroupTitle>
          )}
          <Item>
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
              <RankBadge item={item} />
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
        </div>
      ))}
    </Box>
  );
}
