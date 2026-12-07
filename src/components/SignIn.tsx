"use client";

import { useEffect, useState } from "react";
import styled from "styled-components";
import {
    getAuth,
    GoogleAuthProvider,
    onAuthStateChanged,
    signInWithPopup,
    signOut,
} from "firebase/auth";
import getFirebaseApp from "@/lib/firebase";

// google sign-in
// owner: jonah
// popup, not a redirect. each saved item stores this user's uid
// google has to be turned on in the firebase console or this errors

const Row = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
`;

const AuthButton = styled.button`
    background-color: white;
    color: #3e4d73;
    border: none;
    padding: 8px 14px;
    border-radius: 20px;
    font-weight: bold;
`;

export default function SignIn() {
    const [label, setLabel] = useState("");

    useEffect(() => {
        const auth = getAuth(getFirebaseApp());
        return onAuthStateChanged(auth, (user) => {
            if (!user) {
                setLabel("");
                return;
            }
            setLabel(user.displayName || user.email || "signed in");
        });
    }, []);

    return (
        <Row>
            {label !== "" && <span>{label}</span>}
            <AuthButton
                type="button"
                onClick={() => {
                    const auth = getAuth(getFirebaseApp());
                    if (label !== "") {
                        signOut(auth).catch(() => {
                            console.log("sign out failed");
                        });
                        return;
                    }
                    const provider = new GoogleAuthProvider();
                    signInWithPopup(auth, provider).catch((err) => {
                        console.log("sign in failed: " + err);
                    });
                }}
            >
                {label === "" ? "Sign in" : "Sign out"}
            </AuthButton>
        </Row>
    );
}
