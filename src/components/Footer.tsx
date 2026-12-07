"use client";

import styled from "styled-components";

// site footer. tmdb asked us to say where the posters come from
// owner: jonah

const Bar = styled.footer`
    margin-top: 28px;
    padding: 16px 12px;
    text-align: center;
    color: #5c6578;
    background-color: white;
    border-top: 1px solid #c5cfe8;
    font-size: 14px;
`;

export default function Footer() {
    return (
        <Bar>Movie and TV posters come from TMDB. Click a poster to add it.</Bar>
    );
}
