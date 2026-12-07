"use client";

import Link from "next/link";
import styled from "styled-components";
import { MediaItem } from "@/types";

// rank badge
// owner: Nawaf
// the rank line under each library item. status and rank are tied together:
// - not done yet          -> grey "Finish it to rank it"
// - done and ranked       -> filled badge "#2 in Movies" (each type has its own 1..n)
// - done but not ranked   -> outlined badge with a link to the rank page

const Badge = styled.span<{ $kind: "ranked" | "unranked" | "locked" }>`
  display: inline-block;
  margin-top: 10px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: ${(p) => (p.$kind === "ranked" ? 700 : 400)};
  background-color: ${(p) => (p.$kind === "ranked" ? "#2e8b57" : "white")};
  color: ${(p) => {
    if (p.$kind === "ranked") return "white";
    if (p.$kind === "unranked") return "#5a6fa8";
    return "#8a93a8";
  }};
  border: 1px solid
    ${(p) => {
      if (p.$kind === "ranked") return "#2e8b57";
      if (p.$kind === "unranked") return "#5a6fa8";
      return "#d5dbe8";
    }};
`;

const RankLink = styled(Link)`
  color: #5a6fa8;
  font-weight: 700;
`;

// each type is ranked on its own, so the badge says which list it is in
export function typeName(type: string): string {
  if (type === "book") return "Books";
  if (type === "tv") return "Shows";
  return "Movies";
}

export default function RankBadge({ item }: { item: MediaItem }) {
  if (item.status !== "done") {
    return <Badge $kind="locked">Finish it to rank it</Badge>;
  }

  if (item.rank > 0) {
    return (
      <Badge $kind="ranked">
        #{item.rank} in {typeName(item.type)}
      </Badge>
    );
  }

  return (
    <Badge $kind="unranked">
      Not ranked yet. <RankLink href="/rank">Rank it</RankLink>
    </Badge>
  );
}
