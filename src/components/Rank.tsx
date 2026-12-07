"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import getFirebaseApp from "@/lib/firebase";
import saveRanks from "@/lib/saveRanks";
import tidyRanks from "@/lib/tidyRanks";
import { MediaItem } from "@/types";

// rank
// owner: Christian
// swipe ranking. one unranked title at a time gets compared against titles
// that are already ranked. swipe right = you like the card more, left = less.
// it uses binary insertion, so each new title only needs a few swipes to find its spot.
// after a title is placed, every ranked item gets renumbered 1..n and saved to mongo.
// library reads that rank number (smaller = higher).
// only titles marked "done" get ranked. you cannot rank what you have not finished.

// how far the card has to be dragged before it counts as a swipe
const SWIPE_PX = 110;

const Box = styled.section`
  width: 90%;
  max-width: 860px;
  margin: 24px auto 40px;
  padding: 18px;
  background-color: white;
  border: 1px solid #c5cfe8;
  border-radius: 18px;
`;

const Note = styled.p`
  margin-top: 10px;
`;

const Versus = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: 360px;
  margin: 16px auto 0;
  padding: 10px;
  background-color: white;
  border: 1px solid #5a6fa8;
  border-radius: 8px;
`;

const SmallPoster = styled.img`
  width: 44px;
  height: 66px;
  object-fit: cover;
  background-color: #cccccc;
`;

const SmallBlank = styled.div`
  width: 44px;
  height: 66px;
  background-color: #cccccc;
`;

const Stage = styled.div`
  position: relative;
  display: flex;
  justify-content: center;
  margin-top: 16px;
  min-height: 440px;
`;

const Card = styled.div<{ $x: number; $dragging: boolean }>`
  width: 280px;
  background-color: white;
  border: 2px solid #5a6fa8;
  border-radius: 12px;
  overflow: hidden;
  touch-action: none;
  user-select: none;
  cursor: grab;
  transform: translateX(${(p) => p.$x}px) rotate(${(p) => p.$x / 18}deg);
  transition: ${(p) => (p.$dragging ? "none" : "transform 0.25s ease-out")};

  &:active {
    cursor: grabbing;
  }
`;

const BigPoster = styled.img`
  display: block;
  width: 100%;
  height: 380px;
  object-fit: cover;
  pointer-events: none;
`;

const BigBlank = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 380px;
  padding: 16px;
  background-color: #cccccc;
  font-size: 22px;
  text-align: center;
`;

const CardTitle = styled.p`
  margin: 0;
  padding: 10px 12px;
  font-size: 18px;
  font-weight: 700;
`;

const Stamp = styled.span<{ $show: number; $good: boolean }>`
  position: absolute;
  top: 18px;
  ${(p) => (p.$good ? "left: 18px;" : "right: 18px;")}
  padding: 4px 10px;
  border: 3px solid ${(p) => (p.$good ? "#2e8b57" : "#c0392b")};
  color: ${(p) => (p.$good ? "#2e8b57" : "#c0392b")};
  background-color: white;
  border-radius: 6px;
  font-weight: 700;
  opacity: ${(p) => p.$show};
  pointer-events: none;
`;

const Row = styled.div`
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 14px;
`;

const Button = styled.button`
  background-color: #5a6fa8;
  color: white;
  border: none;
  padding: 10px 18px;
  font-size: 15px;
  border-radius: 6px;

  &:disabled {
    opacity: 0.5;
  }
`;

const Plain = styled.button`
  background-color: white;
  color: #5a6fa8;
  border: 1px solid #5a6fa8;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 13px;
`;

// only finished titles can be ranked
function doneOnly(items: MediaItem[]): MediaItem[] {
  return items.filter((i) => i.status === "done");
}

// ranked done items in order, best first. rank 0 means not ranked.
function rankedList(items: MediaItem[]): MediaItem[] {
  return doneOnly(items)
    .filter((i) => i.rank > 0)
    .sort((a, b) => a.rank - b.rank);
}

// the very first title has nothing to compare against, so it just becomes #1.
// returns the list with that change and saves it.
function seed(list: MediaItem[], uid: string): MediaItem[] {
  const done = doneOnly(list);
  if (done.length === 0 || done.some((i) => i.rank > 0)) {
    return list;
  }
  const firstId = done[0].id;
  saveRanks([{ id: firstId, rank: 1 }], uid).catch(() => {});
  return list.map((it) => (it.id === firstId ? { ...it, rank: 1 } : it));
}

export default function Rank() {
  const [uid, setUid] = useState("");
  const [items, setItems] = useState<MediaItem[]>([]);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  // binary search window into the ranked list for the current unranked item.
  // key ties it to one item + list size, so a new item starts a fresh search.
  const [search, setSearch] = useState({ key: "", lo: 0, hi: 0 });

  // drag state
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startX = useRef(0);
  const busy = useRef(false);

  useEffect(() => {
    const auth = getAuth(getFirebaseApp());
    return onAuthStateChanged(auth, (user) => {
      if (!user) {
        setUid("");
        setItems([]);
        return;
      }
      setLoading(true);
      setNote("");
      setUid(user.uid);
    });
  }, []);

  useEffect(() => {
    if (uid === "") {
      return;
    }
    // clear stray ranks first (old rows, or items no longer done), then load
    tidyRanks(uid)
      .catch(() => "")
      .then(() => fetch("/api/library?userId=" + encodeURIComponent(uid)))
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setNote(data.error);
          return;
        }
        setItems(seed(data.items, uid));
      })
      .catch(() => setNote("could not load your library"))
      .finally(() => setLoading(false));
  }, [uid]);

  const ranked = rankedList(items);
  const doneItems = doneOnly(items);
  const unranked = doneItems.filter((i) => i.rank === 0);
  const current = unranked.length > 0 ? unranked[0] : null;

  const searchKey = (current ? current.id : "") + ":" + ranked.length;
  const lo = search.key === searchKey ? search.lo : 0;
  const hi = search.key === searchKey ? search.hi : ranked.length;
  const mid = Math.floor((lo + hi) / 2);
  const opponent = current && lo < hi ? ranked[mid] : null;

  // puts the current item at index `spot` in the ranked list, renumbers 1..n, saves
  const place = useCallback(
    (item: MediaItem, spot: number) => {
      const order = rankedList(items);
      order.splice(spot, 0, item);

      const updates: { id: string; rank: number }[] = [];
      const newRank = new Map<string, number>();
      order.forEach((it, i) => {
        newRank.set(it.id, i + 1);
        if (it.rank !== i + 1) {
          updates.push({ id: it.id, rank: i + 1 });
        }
      });

      setItems((cur) =>
        cur.map((it) =>
          newRank.has(it.id) ? { ...it, rank: newRank.get(it.id) as number } : it,
        ),
      );

      saveRanks(updates, uid)
        .then((err) => {
          if (err !== "") setNote(err);
        })
        .catch(() => setNote("could not save ranks"));
    },
    [items, uid],
  );

  // likesCurrent = true means the swiped card beats the opponent
  const choose = useCallback(
    (likesCurrent: boolean) => {
      if (!current || !opponent || busy.current) {
        return;
      }
      busy.current = true;

      // fly the card off screen, then move on
      setDragging(false);
      setX(likesCurrent ? 600 : -600);

      setTimeout(() => {
        let newLo = lo;
        let newHi = hi;
        if (likesCurrent) {
          newHi = mid;
        } else {
          newLo = mid + 1;
        }

        if (newLo >= newHi) {
          place(current, newLo);
        } else {
          setSearch({ key: searchKey, lo: newLo, hi: newHi });
        }
        setX(0);
        busy.current = false;
      }, 220);
    },
    [current, opponent, lo, hi, mid, place, searchKey],
  );

  // arrow keys work too
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight") choose(true);
      if (e.key === "ArrowLeft") choose(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [choose]);

  function onDown(e: React.PointerEvent<HTMLDivElement>) {
    if (busy.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    startX.current = e.clientX;
    setDragging(true);
  }

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    setX(e.clientX - startX.current);
  }

  function onUp() {
    if (!dragging) return;
    setDragging(false);
    if (x > SWIPE_PX) {
      choose(true);
    } else if (x < -SWIPE_PX) {
      choose(false);
    } else {
      setX(0);
    }
  }

  // clears every rank so the user can sort from scratch
  function startOver() {
    if (!window.confirm("Clear all ranks and start over?")) {
      return;
    }
    const cleared = items.map((it) => ({ ...it, rank: 0 }));
    const updates = ranked.map((it) => ({ id: it.id, rank: 0 }));
    // the first done title becomes #1 right away so there is something to compare against
    const first = doneItems.length > 0 ? doneItems[0].id : "";
    const next = cleared.map((it) => (it.id === first ? { ...it, rank: 1 } : it));
    if (first !== "") {
      updates.push({ id: first, rank: 1 });
    }
    setItems(next);
    saveRanks(updates, uid)
      .then((err) => {
        if (err !== "") setNote(err);
      })
      .catch(() => setNote("could not reset ranks"));
  }

  if (uid === "") {
    return (
      <Box>
        <h2>Rank</h2>
        <Note>sign in to rank your library.</Note>
      </Box>
    );
  }

  return (
    <Box>
      <h2>Rank</h2>
      {note !== "" && <Note>{note}</Note>}
      {loading && <Note>loading...</Note>}

      {!loading && items.length === 0 && (
        <Note>nothing in your library yet. add some titles on Discover first.</Note>
      )}

      {!loading && items.length > 0 && doneItems.length === 0 && (
        <Note>
          only finished titles can be ranked. mark something as done in the
          Library first.
        </Note>
      )}

      {!loading && doneItems.length > 0 && !current && (
        <>
          <Note>
            everything you finished is ranked ({ranked.length} titles). check the
            Library to see the order, or mark more titles as done.
          </Note>
          <Row>
            <Plain type="button" onClick={startOver}>
              Start over
            </Plain>
          </Row>
        </>
      )}

      {current && opponent && (
        <>
          <Note>
            Do you like this more than the one below? Swipe right for yes, left for
            no. ({unranked.length} left to rank)
          </Note>

          <Versus>
            {opponent.image !== "" ? (
              <SmallPoster src={opponent.image} alt={opponent.title} />
            ) : (
              <SmallBlank />
            )}
            <div>
              <div style={{ fontSize: 13 }}>compared to your #{opponent.rank}</div>
              <strong>{opponent.title}</strong>
            </div>
          </Versus>

          <Stage>
            <Card
              $x={x}
              $dragging={dragging}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
            >
              <Stamp $good={true} $show={Math.min(Math.max(x / SWIPE_PX, 0), 1)}>
                BETTER
              </Stamp>
              <Stamp $good={false} $show={Math.min(Math.max(-x / SWIPE_PX, 0), 1)}>
                WORSE
              </Stamp>
              {current.image !== "" ? (
                <BigPoster src={current.image} alt={current.title} draggable={false} />
              ) : (
                <BigBlank>{current.title}</BigBlank>
              )}
              <CardTitle>
                {current.title} <small>({current.type})</small>
              </CardTitle>
            </Card>
          </Stage>

          <Row>
            <Button type="button" onClick={() => choose(false)}>
              ← Worse
            </Button>
            <Button type="button" onClick={() => choose(true)}>
              Better →
            </Button>
          </Row>
        </>
      )}
    </Box>
  );
}
