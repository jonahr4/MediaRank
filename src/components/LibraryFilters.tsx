"use client";

import styled from "styled-components";
import { MediaItem } from "@/types";

// library filters
// owner: Nawaf
// two rows of pill buttons above the library list.
// row 1 filters by status (want, doing, done). row 2 filters by type (movie, tv, book).
// each button shows how many items match, counted inside whatever the other row picked,
// so "Done (3)" means 3 finished items of the type you are looking at.
// the library keeps the picked values in state and passes them in as props.

const Wrap = styled.div`
  margin-top: 12px;
`;

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
`;

const RowLabel = styled.span`
  width: 52px;
  font-size: 13px;
  color: #3e4d73;
`;

const Pill = styled.button<{ $on: boolean }>`
  background-color: ${(p) => (p.$on ? "#5a6fa8" : "white")};
  color: ${(p) => (p.$on ? "white" : "#5a6fa8")};
  border: 1px solid #5a6fa8;
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 13px;
  cursor: pointer;

  &:hover {
    background-color: ${(p) => (p.$on ? "#4a5d92" : "#eef1f9")};
  }
`;

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "want", label: "Want" },
  { value: "doing", label: "In progress" },
  { value: "done", label: "Done" },
];

const TYPE_FILTERS = [
  { value: "all", label: "All types" },
  { value: "movie", label: "Movies" },
  { value: "tv", label: "Shows" },
  { value: "book", label: "Books" },
];

function matchesStatus(item: MediaItem, value: string): boolean {
  return value === "all" || item.status === value;
}

function matchesType(item: MediaItem, value: string): boolean {
  return value === "all" || item.type === value;
}

// the library uses this to decide which rows to show
export function filterItems(
  items: MediaItem[],
  status: string,
  type: string,
): MediaItem[] {
  return items.filter(
    (item) => matchesStatus(item, status) && matchesType(item, type),
  );
}

type Props = {
  items: MediaItem[];
  status: string;
  type: string;
  onStatusChange: (value: string) => void;
  onTypeChange: (value: string) => void;
};

export default function LibraryFilters({
  items,
  status,
  type,
  onStatusChange,
  onTypeChange,
}: Props) {
  return (
    <Wrap>
      <Row>
        <RowLabel>Status</RowLabel>
        {STATUS_FILTERS.map((f) => (
          <Pill
            key={f.value}
            type="button"
            $on={status === f.value}
            onClick={() => onStatusChange(f.value)}
          >
            {f.label} ({filterItems(items, f.value, type).length})
          </Pill>
        ))}
      </Row>
      <Row>
        <RowLabel>Type</RowLabel>
        {TYPE_FILTERS.map((f) => (
          <Pill
            key={f.value}
            type="button"
            $on={type === f.value}
            onClick={() => onTypeChange(f.value)}
          >
            {f.label} ({filterItems(items, status, f.value).length})
          </Pill>
        ))}
      </Row>
    </Wrap>
  );
}
