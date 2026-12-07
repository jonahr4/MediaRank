"use client";

import styled from "styled-components";
import SignIn from "@/components/SignIn";

// top bar. not a feature, just so every page has the name
// owner: shared setup

const Head = styled.header`
    background-color: #3e4d73;
    color: #ffffff;
    padding: 16px 4% 18px;
    display: flex;
    align-items: center;
`;

const Side = styled.div`
    flex: 1;
    display: flex;
    justify-content: flex-end;
`;

const Title = styled.h1`
    flex: 1;
    text-align: center;
    font-size: calc(18px + 0.6vw);
`;

export default function Header() {
    return (
        <Head>
            <Side />
            <Title>MediaRank</Title>
            <Side>
                <SignIn />
            </Side>
        </Head>
    );
}
