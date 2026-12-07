"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styled, { ThemeProvider } from "styled-components";

// tabs sit in the middle as pills. the open one is filled in
// owner: shared setup

const links = [
    { name: "Discover", href: "/" },
    { name: "Library", href: "/library" },
    { name: "Calendar", href: "/calendar" },
    { name: "Goals", href: "/goals" },
  { name: "Rank", href: "/rank" },
];

const Bar = styled.nav`
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 8px;
    padding: 16px 12px 6px;
`;

const StyledLink = styled(Link)`
    color: ${(props) => ((props.theme as { isActive: boolean }).isActive ? "white" : "#3e4d73")};
    background-color: ${(props) => ((props.theme as { isActive: boolean }).isActive ? "#5a6fa8" : "white")};
    border: 1px solid ${(props) => ((props.theme as { isActive: boolean }).isActive ? "#5a6fa8" : "#c5cfe8")};
    border-radius: 999px;
    text-decoration: none;
    padding: 8px 16px;
    font-size: 15px;
`;

export default function Nav() {
    const pathname = usePathname();

    return (
        <Bar>
            {
                links.map((link) =>
                    <ThemeProvider key={link.name} theme={{ isActive: pathname === link.href }}>
                        <StyledLink href={link.href}>
                            {link.name}
                        </StyledLink>
                    </ThemeProvider>
                )
            }
        </Bar>
    );
}
