// PWA: install prompt, offline and update notices.
const pwa: Record<string, string> = {
    // Install entry points: the footer link and the dismissible card under the home page HUD.
    "pwa.install.action": "Install app",
    "pwa.install.cardTitle": "Play anywhere, even offline",
    "pwa.install.cardBody":
        "Install GitMastery as an app and keep playing on the train or in the lecture hall. Your progress stays on this device.",
    "pwa.install.cardDismiss": "Hide this tip",

    // iPhone and iPad have no install button; these are the Share-menu steps. {icon} is the Share glyph.
    "pwa.ios.title": "Add to Home Screen",
    "pwa.ios.lead":
        "On iPhone and iPad, GitMastery installs from the Share menu. Three taps, and it opens like an app, even offline.",
    "pwa.ios.step1": "Tap Share {icon} in the toolbar or next to the address bar. Not there? Check the ••• menu.",
    "pwa.ios.step2": "Scroll down and choose “Add to Home Screen”.",
    "pwa.ios.step3": "Tap “Add”. GitMastery now lives on your Home Screen.",
    "pwa.ios.done": "Got it",
    "pwa.ios.close": "Close",

    // The strip under the navbar while the device has no connection. A phone shows the title and the
    // short line; wider screens and screen readers get the title and the full body.
    "pwa.offline.title": "You're offline.",
    "pwa.offline.body": "Keep playing — your progress is saved on this device.",
    "pwa.offline.short": "Your progress is saved.",

    // Notices in the corner.
    "pwa.ready.title": "Ready for offline",
    "pwa.ready.body": "The whole game is now saved on this device. No Wi-Fi on the train? Just keep playing.",
    "pwa.update.title": "Update available",
    "pwa.update.body": "Fresh commits just landed on main. Reload to pull them in — your progress stays where it is.",
    "pwa.update.reload": "Reload",
    "pwa.toast.close": "Close notification",
    "pwa.toast.hotkey": "Press F8 to jump to this notice.",
};

export default pwa;
