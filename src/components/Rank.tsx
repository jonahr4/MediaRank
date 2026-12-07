"use client";

import { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import getFirebaseApp from "@/lib/firebase";
import saveRanks from "@/lib/saveRanks";
import tidyRanks from "@/lib/tidyRanks";
import { MediaItem } from "@/types";

// rank
// owner: Christian
// swipe ranking. pick a media type, then one unranked title at a time gets compared
// against titles of that type that are already ranked. swipe right = you like the
// card more, left = less. each type has its own 1..n ranking (movie #1, book #1, ...).
// it uses binary insertion, so each new title only needs a few swipes to find its spot.
// after a title is placed, every ranked item gets renumbered 1..n and saved to mongo.
// library reads that rank number (smaller = higher).
// only titles marked "done" get ranked. you cannot rank what you have not finished.

const TYPES = [
  { value: "movie", label: "Movies" },
  { value: "tv", label: "Shows" },
  { value: "book", label: "Books" },
];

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

const Tabs = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
`;

const Tab = styled.button<{ $active: boolean }>`
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 14px;
  border: 1px solid ${(p) => (p.$active ? "#5a6fa8" : "#c5cfe8")};
  background-color: ${(p) => (p.$active ? "#5a6fa8" : "white")};
  color: ${(p) => (p.$active ? "white" : "#3e4d73")};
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

// finished titles of one type. only these can be ranked.
function doneOfType(items: MediaItem[], type: string): MediaItem[] {
  return items.filter((i) => i.type === type && i.status === "done");
}

// ranked done items of one type in order, best first. rank 0 means not ranked.
function rankedList(items: MediaItem[], type: string): MediaItem[] {
  return doneOfType(items, type)
    .filter((i) => i.rank > 0)
    .sort((a, b) => a.rank - b.rank);
}

// the first title of a type has nothing to compare against, so it just becomes #1.
// returns the list with that change and saves it.
function seed(list: MediaItem[], type: string, uid: string): MediaItem[] {
  const ofType = doneOfType(list, type);
  if (ofType.length === 0 || ofType.some((i) => i.rank > 0)) {
    return list;
  }
  const firstId = ofType[0].id;
  saveRanks([{ id: firstId, rank: 1 }], uid).catch(() => {});
  return list.map((it) => (it.id === firstId ? { ...it, rank: 1 } : it));
}

export default function Rank() {
  const [uid, setUid] = useState("");
  const [items, setItems] = useState<MediaItem[]>([]);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState("movie");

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
        setItems(seed(data.items, type, uid));
      })
      .catch(() => setNote("could not load your library"))
      .finally(() => setLoading(false));
    // only reload when the user changes, not when the type tab changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);

  const allOfType = items.filter((i) => i.type === type);
  const pool = doneOfType(items, type);
  const ranked = rankedList(items, type);
  const unranked = pool.filter((i) => i.rank === 0);
  const current = unranked.length > 0 ? unranked[0] : null;

  const searchKey = (current ? current.id : "") + ":" + ranked.length;
  const lo = search.key === searchKey ? search.lo : 0;
  const hi = search.key === searchKey ? search.hi : ranked.length;
  const mid = Math.floor((lo + hi) / 2);
  const opponent = current && lo < hi ? ranked[mid] : null;

  // puts the current item at index `spot` in the ranked list, renumbers 1..n, saves
  function place(item: MediaItem, spot: number) {
    const order = rankedList(items, item.type);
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
  }

  // likesCurrent = true means the swiped card beats the opponent
  function choose(likesCurrent: boolean) {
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
  }

  // arrow keys work too. the ref always points at the latest choose()
  const chooseRef = useRef(choose);
  useEffect(() => {
    chooseRef.current = choose;
  });
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight") chooseRef.current(true);
      if (e.key === "ArrowLeft") chooseRef.current(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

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

  // switch tabs. a type with nothing ranked yet gets its first title as #1
  function pickType(next: string) {
    if (busy.current) return;
    setType(next);
    setX(0);
    setItems(seed(items, next, uid));
  }

  // clears this type's ranks so the user can sort it from scratch
  function startOver() {
    if (!window.confirm("Clear your " + typeLabel.toLowerCase() + " ranks and start over?")) {
      return;
    }
    const updates = ranked.map((it) => ({ id: it.id, rank: 0 }));
    // the first title becomes #1 right away so there is something to compare against
    const firstId = pool.length > 0 ? pool[0].id : "";
    if (firstId !== "") {
      updates.push({ id: firstId, rank: 1 });
    }
    setItems((cur) =>
      cur.map((it) => {
        if (it.type !== type) return it;
        return { ...it, rank: it.id === firstId ? 1 : 0 };
      }),
    );
    saveRanks(updates, uid)
      .then((err) => {
        if (err !== "") setNote(err);
      })
      .catch(() => setNote("could not reset ranks"));
  }

  const typeLabel = TYPES.find((t) => t.value === type)?.label || "Titles";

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

      <Tabs>
        {TYPES.map((t) => (
          <Tab
            key={t.value}
            type="button"
            $active={t.value === type}
            onClick={() => pickType(t.value)}
          >
            {t.label} ({doneOfType(items, t.value).length})
          </Tab>
        ))}
      </Tabs>

      {!loading && allOfType.length === 0 && (
        <Note>
          no {typeLabel.toLowerCase()} in your library yet. add some on Discover first.
        </Note>
      )}

      {!loading && allOfType.length > 0 && pool.length === 0 && (
        <Note>
          only finished titles can be ranked. mark some {typeLabel.toLowerCase()} as
          done in the Library first.
        </Note>
      )}

      {!loading && pool.length > 0 && !current && (
        <>
          <Note>
            all your finished {typeLabel.toLowerCase()} are ranked ({ranked.length}).
            check the Library to see the order, or mark more as done.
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
