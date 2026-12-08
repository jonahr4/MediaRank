"use client";

import { useEffect, useState } from "react";
import styled from "styled-components";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import getFirebaseApp from "@/lib/firebase";
import setPlannedDate from "@/lib/setPlannedDate";
import MediaDetail from "@/components/MediaDetail";
import { MediaItem } from "@/types";

// calendar
// owner: Christian
// month grid made of plain divs. click a day to see what is planned on it,
// then pick something from the library to plan it for that day.
// click a planned item to open the same info box as discover and mark it watched.
// saves MediaItem.plannedDate as yyyy-mm-dd ("" = no day).

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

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

const MonthBar = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 8px;
`;

const MonthName = styled.h3`
    font-size: 18px;
    color: #3e4d73;
`;

const Pill = styled.button`
    background-color: white;
    color: #3e4d73;
    border: 1px solid #c5cfe8;
    border-radius: 999px;
    padding: 6px 12px;
    font-size: 14px;
`;

const Grid = styled.div`
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 6px;
    margin-top: 12px;
`;

const Weekday = styled.div`
    text-align: center;
    font-size: 12px;
    color: #3e4d73;
    font-weight: 700;
`;

const Day = styled.button<{ $selected: boolean }>`
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 3px;
    min-height: 78px;
    padding: 6px;
    text-align: left;
    background-color: ${(p) => (p.$selected ? "#e3e9f7" : "#f7f8fb")};
    border: ${(p) => (p.$selected ? "2px solid #5a6fa8" : "1px solid #c5cfe8")};
    border-radius: 10px;
    overflow: hidden;
`;

const DayNum = styled.span<{ $today: boolean }>`
    font-size: 13px;
    font-weight: ${(p) => (p.$today ? 700 : 400)};
    color: ${(p) => (p.$today ? "#5a6fa8" : "#222222")};
`;

const Chip = styled.span`
    display: block;
    font-size: 11px;
    padding: 1px 5px;
    background-color: #5a6fa8;
    color: white;
    border-radius: 6px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    cursor: pointer;
`;

const More = styled.span`
    font-size: 11px;
    color: #3e4d73;
`;

const Panel = styled.div`
    margin-top: 18px;
    padding: 14px;
    background-color: #f7f8fb;
    border: 1px solid #c5cfe8;
    border-radius: 14px;
`;

const Item = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 10px;
    padding: 8px;
    background-color: white;
    border: 1px solid #c5cfe8;
    border-radius: 10px;
    cursor: pointer;
`;

const Thumb = styled.img`
    width: 36px;
    height: 54px;
    object-fit: cover;
    border-radius: 6px;
    background-color: #d5dbe8;
`;

const Blank = styled.div`
    width: 36px;
    height: 54px;
    border-radius: 6px;
    background-color: #d5dbe8;
`;

const Grow = styled.div`
    flex: 1;
`;

const AddRow = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 12px;
`;

const Pick = styled.select`
    flex: 1;
    min-width: 200px;
    padding: 8px;
    font-size: 14px;
    border: 1px solid #c5cfe8;
    border-radius: 8px;
`;

const Button = styled.button`
    background-color: #5a6fa8;
    color: white;
    border: none;
    padding: 8px 16px;
    border-radius: 8px;
`;

// yyyy-mm-dd from local year/month/day. not toISOString, that shifts to UTC
function dateKey(year: number, month: number, day: number): string {
    return (
        year +
        "-" +
        String(month + 1).padStart(2, "0") +
        "-" +
        String(day).padStart(2, "0")
    );
}

function todayKey(): string {
    const d = new Date();
    return dateKey(d.getFullYear(), d.getMonth(), d.getDate());
}

// "2026-12-09" -> "Wed, Dec 9"
function prettyDate(key: string): string {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
    });
}

export default function CalendarBoard() {
    const [uid, setUid] = useState("");
    const [items, setItems] = useState<MediaItem[]>([]);
    const [note, setNote] = useState("");

    const now = new Date();
    const [year, setYear] = useState(now.getFullYear());
    const [month, setMonth] = useState(now.getMonth());
    const [selected, setSelected] = useState(todayKey());
    const [pickId, setPickId] = useState("");
    const [openItem, setOpenItem] = useState<MediaItem | null>(null);

    useEffect(() => {
        const auth = getAuth(getFirebaseApp());
        return onAuthStateChanged(auth, (user) => {
            if (!user) {
                setUid("");
                setItems([]);
                setOpenItem(null);
                return;
            }
            setNote("loading...");
            setUid(user.uid);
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
            .catch(() => setNote("could not load your library"));
    }, [uid]);

    // saves the day, then updates the list right away
    function plan(id: string, date: string) {
        setPlannedDate(id, date, uid)
            .then((err) => {
                if (err !== "") {
                    setNote(err);
                    return;
                }
                setNote("");
                setItems((cur) =>
                    cur.map((it) => (it.id === id ? { ...it, plannedDate: date } : it)),
                );
            })
            .catch(() => setNote("could not save that day"));
    }

    // same status the library dropdown uses. done means watched or read.
    function markDone(item: MediaItem) {
        fetch(
            "/api/library?id=" +
                encodeURIComponent(item.id) +
                "&userId=" +
                encodeURIComponent(uid) +
                "&status=done",
            { method: "PATCH" },
        )
            .then((res) => res.json())
            .then((data) => {
                if (data.error) {
                    setNote(data.error);
                    return;
                }
                setNote("");
                setItems((cur) =>
                    cur.map((it) => (it.id === item.id ? { ...it, status: "done" } : it)),
                );
                setOpenItem((cur) =>
                    cur && cur.id === item.id ? { ...cur, status: "done" } : cur,
                );
            })
            .catch(() => setNote("could not update that item"));
    }

    function moveMonth(step: number) {
        let m = month + step;
        let y = year;
        if (m < 0) {
            m = 11;
            y -= 1;
        }
        if (m > 11) {
            m = 0;
            y += 1;
        }
        setMonth(m);
        setYear(y);
    }

    function goToday() {
        const d = new Date();
        setYear(d.getFullYear());
        setMonth(d.getMonth());
        setSelected(todayKey());
    }

    // items grouped by their planned day
    const byDay: Record<string, MediaItem[]> = {};
    for (const it of items) {
        if (it.plannedDate !== "") {
            if (!byDay[it.plannedDate]) byDay[it.plannedDate] = [];
            byDay[it.plannedDate].push(it);
        }
    }

    // leading blanks so day 1 lands on the right weekday
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = todayKey();

    const cells = [];
    for (let i = 0; i < firstWeekday; i++) {
        cells.push(<div key={"blank" + i} />);
    }
    for (let day = 1; day <= daysInMonth; day++) {
        const key = dateKey(year, month, day);
        const planned = byDay[key] || [];
        cells.push(
            <Day
                key={key}
                type="button"
                $selected={key === selected}
                onClick={() => setSelected(key)}
            >
                <DayNum $today={key === today}>{day}</DayNum>
                {planned.slice(0, 2).map((it) => (
                    <Chip
                        key={it.id}
                        title={it.title}
                        onClick={(event) => {
                            event.stopPropagation();
                            setSelected(key);
                            setOpenItem(it);
                        }}
                    >
                        {it.title}
                    </Chip>
                ))}
                {planned.length > 2 && <More>+{planned.length - 2} more</More>}
            </Day>,
        );
    }

    const onSelected = byDay[selected] || [];
    // anything not already on this day can be added. finished items stay out
    const choices = items.filter(
        (it) => it.plannedDate !== selected && it.status !== "done",
    );

    if (uid === "") {
        return (
            <Box>
                <h2>Calendar</h2>
                <Line>sign in to plan your library.</Line>
            </Box>
        );
    }

    return (
        <Box>
            <h2>Calendar</h2>
            {note !== "" && <Line>{note}</Line>}

            <MonthBar>
                <Pill type="button" onClick={() => moveMonth(-1)}>
                    ← Prev
                </Pill>
                <MonthName>
                    {MONTHS[month]} {year}
                </MonthName>
                <div style={{ display: "flex", gap: 6 }}>
                    <Pill type="button" onClick={goToday}>
                        Today
                    </Pill>
                    <Pill type="button" onClick={() => moveMonth(1)}>
                        Next →
                    </Pill>
                </div>
            </MonthBar>

            <Grid>
                {WEEKDAYS.map((w) => (
                    <Weekday key={w}>{w}</Weekday>
                ))}
                {cells}
            </Grid>

            <Panel>
                <strong>{prettyDate(selected)}</strong>
                {onSelected.length === 0 && <Line>nothing planned for this day.</Line>}
                {onSelected.map((it) => (
                    <Item key={it.id} onClick={() => setOpenItem(it)}>
                        {it.image !== "" ? <Thumb src={it.image} alt={it.title} /> : <Blank />}
                        <Grow>
                            <div>
                                <strong>{it.title}</strong>
                            </div>
                            <div style={{ fontSize: 13, color: "#3e4d73" }}>{it.type}</div>
                        </Grow>
                        <Pill
                            type="button"
                            onClick={(event) => {
                                event.stopPropagation();
                                plan(it.id, "");
                            }}
                        >
                            Remove
                        </Pill>
                    </Item>
                ))}

                {items.length === 0 ? (
                    <Line>your library is empty. add something on Discover first.</Line>
                ) : (
                    <AddRow>
                        <Pick value={pickId} onChange={(e) => setPickId(e.target.value)}>
                            <option value="">plan something for this day...</option>
                            {choices.map((it) => (
                                <option key={it.id} value={it.id}>
                                    {it.title +
                                        " (" +
                                        it.type +
                                        ")" +
                                        (it.plannedDate !== ""
                                            ? " - moves from " + prettyDate(it.plannedDate)
                                            : "")}
                                </option>
                            ))}
                        </Pick>
                        <Button
                            type="button"
                            disabled={pickId === ""}
                            onClick={() => {
                                plan(pickId, selected);
                                setPickId("");
                            }}
                        >
                            Add
                        </Button>
                    </AddRow>
                )}
            </Panel>

            {openItem && (
                <MediaDetail
                    type={openItem.type}
                    externalId={openItem.externalId}
                    title={openItem.title}
                    image={openItem.image}
                    onClose={() => setOpenItem(null)}
                >
                    {openItem.status === "done" ? (
                        <Line>{openItem.type === "book" ? "Read" : "Watched"}</Line>
                    ) : (
                        <Button type="button" onClick={() => markDone(openItem)}>
                            {openItem.type === "book" ? "Mark as read" : "Mark as watched"}
                        </Button>
                    )}
                    <Line>
                        {openItem.rank === 0 ? "Not ranked yet" : "Rank " + openItem.rank}
                    </Line>
                </MediaDetail>
            )}
        </Box>
    );
}
