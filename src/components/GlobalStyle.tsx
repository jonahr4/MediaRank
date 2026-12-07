"use client";

import { createGlobalStyle } from "styled-components";

// one global style for the whole app. pages should not add another css file
// shared colors: page #e7ebf2, cards white, lines #c5cfe8, blue #5a6fa8, dark blue #3e4d73
// owner: shared setup

const GlobalStyle = createGlobalStyle`
    * {
        margin: 0;
        box-sizing: border-box;
    }

    body {
        background-color: #e7ebf2;
        color: #222222;
        font-family: Arial, Helvetica, sans-serif;
        line-height: 1.4;
        min-height: 100vh;
        display: flex;
        flex-direction: column;
    }

    main {
        flex: 1;
    }

    h2 {
        font-size: 22px;
        margin-bottom: 8px;
    }

    button,
    input,
    select {
        font-family: Arial, Helvetica, sans-serif;
    }

    button {
        cursor: pointer;
    }

    button:disabled {
        cursor: default;
        opacity: 0.55;
    }
`;

export default GlobalStyle;
