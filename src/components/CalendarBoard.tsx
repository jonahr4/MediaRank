"use client";

import styled from "styled-components";

// calendar
// owner: unassigned
// pick a media item and set plannedDate (yyyy-mm-dd).
// that field already exists on MediaItem, this page just has to update it.
// showing a real month grid can be plain divs, we dont need a calendar library.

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

export default function CalendarBoard() {
    return (
        <Box>
            <h2>Calendar</h2>
            <Line>
                placeholder. assign a day to watch, read, or play something from the library.
            </Line>
            <Line>
                save the day on that items plannedDate. then this page can group items by that day.
            </Line>
        </Box>
    );
}
