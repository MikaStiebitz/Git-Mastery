import { beforeEach, describe, expect, it, vi } from "vitest";
import { forgetSupporter, readSupporter, redeemSupporterCode, SUPPORTER_KEY } from "~/lib/supporter/store";
import * as code from "~/lib/supporter/code";

describe("supporter store", () => {
    beforeEach(() => {
        localStorage.clear();
        vi.restoreAllMocks();
    });

    it("is empty for a visitor who never redeemed anything", () => {
        expect(readSupporter()).toBeNull();
    });

    it("remembers a verified code and keeps the same object until the text changes", async () => {
        vi.spyOn(code, "verifySupporterCode").mockResolvedValue({ ok: true, payload: { v: 1, n: "Ada" } });
        const result = await redeemSupporterCode("GM1.x.y");
        expect(result.ok).toBe(true);
        const first = readSupporter();
        expect(first?.name).toBe("Ada");
        expect(readSupporter()).toBe(first);
    });

    it("stores nothing for a code that did not verify", async () => {
        vi.spyOn(code, "verifySupporterCode").mockResolvedValue({ ok: false, reason: "invalid" });
        expect(await redeemSupporterCode("nope")).toEqual({ ok: false, reason: "invalid" });
        expect(localStorage.getItem(SUPPORTER_KEY)).toBeNull();
    });

    it("ignores a damaged record instead of crashing the page", () => {
        localStorage.setItem(SUPPORTER_KEY, "{not json");
        expect(readSupporter()).toBeNull();
        localStorage.setItem(SUPPORTER_KEY, JSON.stringify({ name: "no date" }));
        expect(readSupporter()).toBeNull();
    });

    it("forgets on request", async () => {
        vi.spyOn(code, "verifySupporterCode").mockResolvedValue({ ok: true, payload: { v: 1 } });
        await redeemSupporterCode("x");
        forgetSupporter();
        expect(readSupporter()).toBeNull();
    });
});
