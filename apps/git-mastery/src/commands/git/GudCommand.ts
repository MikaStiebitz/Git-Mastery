// src/commands/git/GudCommand.ts
import type { Command, CommandArgs, CommandContext, FlagSpec } from "../base/Command";

/**
 * Width of the reward row between its two ║. One less than the box's 59, as the row has always
 * been: its two ⚡ render double-width in most terminal fonts.
 */
const REWARD_ROW_WIDTH = 58;

/** The reward line, centred in the box: points and coins named apart once they differ. */
function rewardRow({ score, coins }: { score: number; coins: number }): string {
    const text =
        score === coins
            ? `⚡ +${score} BONUS POINTS UNLOCKED! ⚡`
            : `⚡ +${score} POINTS · +${coins} COINS UNLOCKED! ⚡`;
    const left = Math.max(0, Math.floor((REWARD_ROW_WIDTH - text.length) / 2));
    return `║${" ".repeat(left)}${text}${" ".repeat(Math.max(0, REWARD_ROW_WIDTH - left - text.length))}║`;
}

export class GudCommand implements Command {
    name = "git gud";
    description = "???";
    usage = "git gud";
    examples = ["git gud"];
    includeInTabCompletion = false; // Keep it secret!
    supportsFileCompletion = false;

    /** Flag semantics for this command (see FlagSpec). */
    flagSpec: FlagSpec = {
        boolean: [],
        value: [],
    };
    execute(_args: CommandArgs, context: CommandContext): string[] {
        const { progressManager } = context;

        const isFirstTime = !progressManager.hasActivatedGitGud();

        if (isFirstTime) {
            // First time activation - give bonus and show special message. The box prints what is
            // actually paid: a seasonal event doubles the coins but not the points.
            const reward = progressManager.eggReward();
            progressManager.activateGitGud();

            return [
                "",
                "╔═══════════════════════════════════════════════════════════╗",
                "║                                                           ║",
                "║          🎮  G I T   G U D   A C H I E V E D  🎮          ║",
                "║                                                           ║",
                "║  ═══════════════════════════════════════════════════════  ║",
                "║                                                           ║",
                "║     You discovered the legendary Easter Egg command!      ║",
                "║                                                           ║",
                rewardRow(reward),
                "║                                                           ║",
                "║  ═══════════════════════════════════════════════════════  ║",
                "║                                                           ║",
                "║   In the world of gaming, 'git gud' means 'get good'...  ║",
                "║   But you? You're already a Git legend! 😎               ║",
                "║                                                           ║",
                "║   Fun fact: This is the only Git command that doesn't    ║",
                "║   actually exist... but maybe it should! 💪               ║",
                "║                                                           ║",
                "║  ═══════════════════════════════════════════════════════  ║",
                "║                                                           ║",
                "║          May your commits be clean and your              ║",
                "║          merges conflict-free! 🚀                         ║",
                "║                                                           ║",
                "╚═══════════════════════════════════════════════════════════╝",
                "",
            ];
        } else {
            // Already activated - show different messages
            const messages = [
                [
                    "",
                    "🎮 You're already gud! 🎮",
                    "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                    "The bonus has already been claimed.",
                    "But hey, you can type this as many times as you want!",
                    "It's your secret victory dance. 💃",
                    "",
                ],
                [
                    "",
                    "🏆 Still gud, still going! 🏆",
                    "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                    "You already got the +50 points,",
                    "but we appreciate the enthusiasm! 😄",
                    "",
                ],
                [
                    "",
                    "✨ Git Gud Mode: ACTIVE ✨",
                    "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                    "Reminder: You're crushing it!",
                    "Keep learning, keep growing! 🚀",
                    "",
                ],
                [
                    "",
                    "🎯 Pro Tip 🎯",
                    "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
                    "When stuck on a level:",
                    "1. Read the task carefully",
                    "2. Try 'git help'",
                    "3. Remember: git gud 😉",
                    "",
                ],
            ];

            const randomMessage = messages[Math.floor(Math.random() * messages.length)];
            return randomMessage!;
        }
    }
}
