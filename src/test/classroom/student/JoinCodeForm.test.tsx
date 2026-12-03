import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, screen } from "@testing-library/react";

import { displayCode, JoinCodeForm } from "~/components/classroom/student/JoinCodeForm";
import type * as ClassroomApi from "~/lib/classroomApi";
import { en, makeSummary, renderInLanguage } from "./fixtures";

const mocks = vi.hoisted(() => ({
    joinClass: vi.fn(),
}));

vi.mock("~/contexts/AuthContext", () => ({
    useAuth: () => ({ authed: (call: (token: string) => Promise<unknown>) => call("student-token") }),
}));
vi.mock("~/lib/classroomApi", async importOriginal => ({
    ...(await importOriginal<typeof ClassroomApi>()),
    joinClass: mocks.joinClass,
}));

const field = () => screen.getByLabelText(en("classroom.join.codeLabel")) as HTMLInputElement;
const joinButton = () => screen.getByRole("button", { name: en("classroom.join.action") });

function type(value: string) {
    fireEvent.change(field(), { target: { value } });
}

async function submit() {
    await act(async () => {
        fireEvent.click(joinButton());
    });
}

beforeEach(() => {
    mocks.joinClass.mockReset();
});

afterEach(cleanup);

describe("displayCode", () => {
    it("draws the dash in once the second group starts", () => {
        expect(displayCode("")).toBe("");
        expect(displayCode("ABCD")).toBe("ABCD");
        expect(displayCode("ABCDE")).toBe("ABCD-E");
        expect(displayCode("ABCDEFGH")).toBe("ABCD-EFGH");
    });
});

describe("the class code field", () => {
    it("upper-cases what is typed and draws the dash in", () => {
        renderInLanguage(<JoinCodeForm />);
        type("abcd efgh");
        expect(field().value).toBe("ABCD-EFGH");
    });

    it("stops at eight characters", () => {
        renderInLanguage(<JoinCodeForm />);
        type("ABCDEFGHJK");
        expect(field().value).toBe("ABCD-EFGH");
    });

    it("takes the code out of a pasted invite link", () => {
        renderInLanguage(<JoinCodeForm />);
        fireEvent.paste(field(), {
            clipboardData: { getData: () => "https://gitmastery.me/classroom/join/?code=wxyz-2345" },
        });
        expect(field().value).toBe("WXYZ-2345");
    });

    it("removes the character before the dash when backspace only took the dash", () => {
        renderInLanguage(<JoinCodeForm />);
        type("ABCDEFGH");
        // The caret sat right after the dash; the browser removed just the dash.
        fireEvent.input(field(), {
            target: { value: "ABCDEFGH", selectionStart: 4, selectionEnd: 4 },
            inputType: "deleteContentBackward",
        });
        expect(field().value).toBe("ABCE-FGH");
    });

    it("starts from a code handed in, cleaned up", () => {
        renderInLanguage(<JoinCodeForm initialCode="abcd-efgh" />);
        expect(field().value).toBe("ABCD-EFGH");
    });
});

describe("checking the code before asking the server", () => {
    it("warns about a look-alike character as it is typed", () => {
        renderInLanguage(<JoinCodeForm />);
        type("ABCD0");
        expect(screen.getByText(en("classroom.join.lookalike"))).toBeInTheDocument();
    });

    it("refuses a code with a look-alike character and says why", async () => {
        renderInLanguage(<JoinCodeForm />);
        type("ABCD0FGH");
        await submit();
        expect(screen.getByRole("alert")).toHaveTextContent(en("classroom.join.lookalike"));
        expect(field()).toHaveAttribute("aria-invalid", "true");
        expect(mocks.joinClass).not.toHaveBeenCalled();
    });

    it("refuses a code that is too short", async () => {
        renderInLanguage(<JoinCodeForm />);
        type("ABC");
        await submit();
        expect(screen.getByRole("alert")).toHaveTextContent(en("classroom.error.invalid_code"));
        expect(mocks.joinClass).not.toHaveBeenCalled();
    });

    it("drops the error as soon as the code is edited", async () => {
        renderInLanguage(<JoinCodeForm />);
        type("ABC");
        await submit();
        type("ABCD");
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
});

describe("joining", () => {
    it("joins with the cleaned-up code and hands the class on", async () => {
        const joined = makeSummary({ id: 12 });
        mocks.joinClass.mockResolvedValue({ ok: true, class: joined });
        const onJoined = vi.fn();
        renderInLanguage(<JoinCodeForm onJoined={onJoined} />);

        type("abcd-efgh");
        await submit();

        expect(mocks.joinClass).toHaveBeenCalledWith("student-token", "ABCDEFGH");
        expect(onJoined).toHaveBeenCalledWith(joined);
        expect(screen.getByRole("button", { name: en("classroom.join.joined") })).toBeDisabled();
    });

    it("shows the server's reason and lets the student try again", async () => {
        mocks.joinClass.mockResolvedValue({ ok: false, code: "class_not_found", status: 404, retryable: false });
        renderInLanguage(<JoinCodeForm />);

        type("ABCDEFGH");
        await submit();

        expect(screen.getByRole("alert")).toHaveTextContent(en("classroom.error.class_not_found"));
        expect(joinButton()).toBeEnabled();
    });

    it("only hands the code over when the caller asks for that", async () => {
        const onCode = vi.fn();
        renderInLanguage(<JoinCodeForm onCode={onCode} submitLabel="Find class" />);

        type("abcdefgh");
        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: "Find class" }));
        });

        expect(onCode).toHaveBeenCalledWith("ABCDEFGH");
        expect(mocks.joinClass).not.toHaveBeenCalled();
    });
});
