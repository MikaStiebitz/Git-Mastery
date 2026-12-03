import { describe, expect, it } from "vitest";
import {
    detectInstallPlatform,
    isRunningInstalled,
    resolveInstallMode,
    type InstallState,
} from "~/lib/pwa/installPlatform";

const UA = {
    iPhoneSafari:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
    iPhoneChrome:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1",
    iPadSafari:
        "Mozilla/5.0 (iPad; CPU OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1",
    // iPadOS asks for the desktop site by default and then looks exactly like a Mac.
    iPadDesktopMode:
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15",
    macSafari:
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15",
    instagram:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 357.0.0.25.101 (iPhone15,3; iOS 18_1; en_US; en; scale=3.00; 1290x2796; 667294539)",
    facebookWithSafariToken:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari/604.1 [FBAN/FBIOS;FBAV/490.0.0.27.105;]",
    androidChrome:
        "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
    desktopChrome:
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    firefox: "Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0",
};

describe("detectInstallPlatform", () => {
    it.each([
        ["Safari on iPhone", UA.iPhoneSafari, 5],
        ["Chrome on iPhone (Add to Home Screen works there since iOS 16.4)", UA.iPhoneChrome, 5],
        ["Safari on iPad", UA.iPadSafari, 5],
        ["Safari on iPad in desktop mode", UA.iPadDesktopMode, 5],
    ])("offers the iOS steps in %s", (_name, userAgent, maxTouchPoints) => {
        expect(detectInstallPlatform({ userAgent, maxTouchPoints })).toBe("ios");
    });

    it.each([
        ["Safari on a Mac", UA.macSafari, 0],
        ["Instagram's in-app browser", UA.instagram, 5],
        ["Facebook's in-app browser", UA.facebookWithSafariToken, 5],
        ["Chrome on Android", UA.androidChrome, 5],
        ["Chrome on the desktop", UA.desktopChrome, 0],
        ["Firefox", UA.firefox, 0],
    ])("does not offer the iOS steps in %s", (_name, userAgent, maxTouchPoints) => {
        expect(detectInstallPlatform({ userAgent, maxTouchPoints })).toBe("other");
    });

    it("treats a missing touch-point count as a device without touch", () => {
        expect(detectInstallPlatform({ userAgent: UA.iPadDesktopMode })).toBe("other");
    });
});

describe("isRunningInstalled", () => {
    const only = (query: string) => (q: string) => q === query;

    it("recognises the installed display modes", () => {
        expect(isRunningInstalled(only("(display-mode: standalone)"))).toBe(true);
        expect(isRunningInstalled(only("(display-mode: minimal-ui)"))).toBe(true);
        expect(isRunningInstalled(only("(display-mode: window-controls-overlay)"))).toBe(true);
    });

    it("recognises an older iOS home-screen app by navigator.standalone", () => {
        expect(isRunningInstalled(() => false, true)).toBe(true);
    });

    it("does not mistake a browser tab, even a full-screen one, for the app", () => {
        expect(isRunningInstalled(only("(display-mode: browser)"), false)).toBe(false);
        expect(isRunningInstalled(only("(display-mode: fullscreen)"))).toBe(false);
    });
});

describe("resolveInstallMode", () => {
    const state = (overrides: Partial<InstallState> = {}): InstallState => ({
        standalone: false,
        installed: false,
        hasPrompt: false,
        platform: "other",
        ...overrides,
    });

    it("uses the browser's own prompt whenever it offered one", () => {
        expect(resolveInstallMode(state({ hasPrompt: true }))).toBe("prompt");
        expect(resolveInstallMode(state({ hasPrompt: true, platform: "ios" }))).toBe("prompt");
    });

    it("shows the iOS steps on iPhone and iPad", () => {
        expect(resolveInstallMode(state({ platform: "ios" }))).toBe("ios");
    });

    it("offers nothing where installing is not possible", () => {
        expect(resolveInstallMode(state())).toBeNull();
    });

    it("offers nothing once the game runs as an app or was just installed", () => {
        expect(resolveInstallMode(state({ standalone: true, hasPrompt: true }))).toBeNull();
        expect(resolveInstallMode(state({ standalone: true, platform: "ios" }))).toBeNull();
        expect(resolveInstallMode(state({ installed: true, hasPrompt: true }))).toBeNull();
    });
});
