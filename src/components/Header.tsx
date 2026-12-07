"use client";

import styled from "styled-components";
import SignIn from "@/components/SignIn";

// top bar. not a feature, just so every page has the name
// owner: shared setup

const Head = styled.header`
    background-color: #667db8;
    color: #ffffff;
    padding: 12px 1%;
    display: flex;
    align-items: center;
    justify-content: space-between;
`;

const Title = styled.h1`
    font-size: calc(16px + 1vw);
`;

export default function Header() {
    return (
        <Head>
            <Title>MediaRank</Title>
            <SignIn />
        </Head>
    );
}
