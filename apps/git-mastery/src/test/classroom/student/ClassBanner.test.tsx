import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen } from "@testing-library/react";

import { ClassBanner } from "~/components/classroom/ClassBanner";
import { classHref, getActiveClass, setActiveClass, type ActiveClass } from "~/lib/classroom";
import { en, renderInLanguage } from "./fixtures";

const mocks = vi.hoisted(() => ({
    game: { currentStage: "Intro", currentLevel: 2 },
}));

const progressManager = { getProgress: () => ({ completedLevels: { Intro: [1] }, levelStars: {} }) };
vi.mock("~/contexts/GameContext", () => ({
    useGameContext: () => ({ ...mocks.game, progressManager }),
}));
vi.mock("next/link", () => ({
    default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
        <a href={href} {...rest}>
            {children}
        </a>
    ),
}));

/** The class as the class page would remember it; only what a test cares about is spelled out. */
function active(overrides: Partial<ActiveClass> & Pick<ActiveClass, "levels">): ActiveClass {
    return {
        id: 7,
        name: "10b Informatik",
        sequential: false,
        graphVisible: true,
        graphInteractive: true,
        visualMode: true,
        ...overrides,
    };
}

const strip = () => screen.queryByRole("navigation", { name: en("classroom.banner.label") });

beforeEach(() => {
    mocks.game = { currentStage: "Intro", currentLevel: 2 };
    sessionStorage.clear();
});

afterEach(cleanup);

describe("the class strip on a level", () => {
    it("stays away without an active class", () => {
        renderInLanguage(<ClassBanner />);
        expect(strip()).not.toBeInTheDocument();
    });

    it("stays away on a level the class does not contain", () => {
        setActiveClass(active({ levels: ["branches/1"], sequential: false }));
        renderInLanguage(<ClassBanner />);
        expect(strip()).not.toBeInTheDocument();
    });

    it("names the class, places the level in it and leads back to the class", () => {
        setActiveClass(active({ levels: ["intro/1", "intro/2", "intro/3"], sequential: true }));
        renderInLanguage(<ClassBanner />);

        expect(strip()).toHaveTextContent("10b Informatik");
        expect(strip()).toHaveTextContent(en("classroom.banner.position", { index: 2, total: 3 }));
        expect(screen.getByRole("link", { name: en("classroom.banner.back") })).toHaveAttribute("href", classHref(7));
    });

    it("leads a teacher's preview back to the preview", () => {
        setActiveClass(active({ levels: ["intro/2"], sequential: false, preview: true }));
        renderInLanguage(<ClassBanner />);
        expect(screen.getByRole("link", { name: en("classroom.banner.back") })).toHaveAttribute(
            "href",
            classHref(7, { preview: "1" }),
        );
    });

    it("forgets the class when dismissed", () => {
        setActiveClass(active({ levels: ["intro/2"], sequential: false }));
        renderInLanguage(<ClassBanner />);

        fireEvent.click(screen.getByRole("button", { name: en("classroom.banner.dismiss") }));

        expect(strip()).not.toBeInTheDocument();
        expect(getActiveClass()).toBeNull();
    });
});
