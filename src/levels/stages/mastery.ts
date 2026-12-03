import {
    createLevel,
    createRequirement,
    createStory,
    createInitialState,
    createFileStructure,
    createGitState,
} from "../LevelCreator";

const masteryLevel1 = createLevel({
    id: 1,
    name: "mastery.level1.name",
    description: "mastery.level1.description",
    objectives: [
        "mastery.level1.objective1",
        "mastery.level1.objective2",
        "mastery.level1.objective3",
        "mastery.level1.objective4",
    ],
    hints: ["mastery.level1.hint1", "mastery.level1.hint2", "mastery.level1.hint3", "mastery.level1.hint4"],
    requirementLogic: "all",
    requirements: [
        createRequirement({
            command: "git merge",
            requiresArgs: ["any"],
            description: "mastery.level1.requirement1.description",
            successMessage: "mastery.level1.requirement1.success",
            id: "git-merge-feature",
        }),
        createRequirement({
            command: "git add",
            requiresArgs: ["any"],
            description: "mastery.level1.requirement2.description",
            successMessage: "mastery.level1.requirement2.success",
            id: "git-add-all",
        }),
        createRequirement({
            command: "git commit",
            requiresArgs: ["-m"],
            // The commit has to conclude the merge, not just record something.
            checkMergeExists: true,
            description: "mastery.level1.requirement3.description",
            successMessage: "mastery.level1.requirement3.success",
            id: "git-commit-message",
        }),
    ],
    story: createStory({
        title: "mastery.level1.story.title",
        narrative: "mastery.level1.story.narrative",
        realWorldContext: "mastery.level1.story.realWorldContext",
        taskIntroduction: "mastery.level1.story.taskIntroduction",
    }),
    initialState: createInitialState({
        files: [
            createFileStructure(
                "/src/app.js",
                "// Main application\nconst auth = require('./auth');\nconst payments = require('./payments');\nconst ui = require('./ui');\n\napp.use(auth);\napp.use(payments);\napp.use(ui);",
            ),
            createFileStructure(
                "/src/utils/shared.js",
                "// Shared utilities - BASE VERSION\nfunction formatDate(date) {\n  return date.toISOString();\n}",
            ),
        ],
        git: createGitState({
            initialized: true,
            currentBranch: "main",
            branches: ["main", "feature/auth", "feature/payments", "feature/ui"],
            // Three teams branched off the same commit and two of them changed the same function.
            commits: [
                {
                    message: "Initial application structure",
                    files: ["/src/app.js", "/src/utils/shared.js"],
                },
                // Git's octopus strategy only lets the last branch conflict, so the two branches that
                // disagree about shared.js (payments and ui) come last.
                {
                    message: "Add authentication middleware",
                    branch: "feature/auth",
                    files: ["/src/auth.js"],
                    contents: {
                        "/src/auth.js":
                            "// Authentication middleware\nmodule.exports = function auth(req, res, next) {\n  if (!req.user) return res.status(401).end();\n  next();\n};",
                    },
                },
                // Back to main before the next team branches off.
                { message: "", files: [], branch: "main" },
                {
                    message: "Add payment processing",
                    branch: "feature/payments",
                    files: ["/src/payments.js", "/src/utils/shared.js"],
                    contents: {
                        "/src/payments.js":
                            "// Payment processing\nmodule.exports = function payments(req, res, next) {\n  next();\n};",
                        "/src/utils/shared.js":
                            "// Shared utilities\nfunction formatDate(date) {\n  // Payments team needs locale format for receipts\n  return date.toLocaleDateString();\n}",
                    },
                },
                { message: "", files: [], branch: "main" },
                {
                    message: "Add UI helpers",
                    branch: "feature/ui",
                    files: ["/src/ui.js", "/src/utils/shared.js"],
                    contents: {
                        "/src/ui.js":
                            "// UI utility functions\nfunction formatCurrency(amount) {\n  return '$' + amount.toFixed(2);\n}\n\nmodule.exports = { formatCurrency };",
                        "/src/utils/shared.js":
                            "// Shared utilities\nfunction formatDate(date) {\n  // UI team shows dates the way users read them\n  return date.toLocaleString();\n}",
                    },
                },
            ],
        }),
    }),
});

// Level 2: Git hooks — read the pre-commit hook and fix what it would reject.
// The simulator does not execute hooks, so the level never pretends it does: the player reads the
// hook, reviews the change it would block, and makes the commit the hook would let through.
const masteryLevel2 = createLevel({
    id: 2,
    name: "mastery.level2.name",
    description: "mastery.level2.description",
    objectives: ["mastery.level2.objective1", "mastery.level2.objective2", "mastery.level2.objective3"],
    hints: ["mastery.level2.hint1", "mastery.level2.hint2", "mastery.level2.hint3", "mastery.level2.hint4"],
    requirementLogic: "all",
    requirements: [
        createRequirement({
            command: "git diff",
            checkDiffHasContent: true,
            description: "mastery.level2.requirement1.description",
            successMessage: "mastery.level2.requirement1.success",
            id: "review-change-for-hook",
        }),
        createRequirement({
            command: "git add",
            requiresArgs: ["any"],
            // The hook blocks hardcoded keys; staging only counts once the key is gone.
            checkFileNotContains: { path: "/src/main.js", text: "sk-test-" },
            description: "mastery.level2.requirement2.description",
            successMessage: "mastery.level2.requirement2.success",
            id: "stage-without-secret",
        }),
        createRequirement({
            command: "git commit",
            requiresArgs: ["-m"],
            checkFileNotContains: { path: "/src/main.js", text: "sk-test-" },
            description: "mastery.level2.requirement3.description",
            successMessage: "mastery.level2.requirement3.success",
            id: "commit-passing-hook",
        }),
    ],
    story: createStory({
        title: "mastery.level2.story.title",
        narrative: "mastery.level2.story.narrative",
        realWorldContext: "mastery.level2.story.realWorldContext",
        taskIntroduction: "mastery.level2.story.taskIntroduction",
    }),
    initialState: createInitialState({
        files: [
            createFileStructure(
                "/.git/hooks/pre-commit",
                `#!/bin/sh
# pre-commit hook: Git runs this before every commit.
# If it exits with a non-zero code, the commit is cancelled.

echo "Running pre-commit checks..."

npm run lint || exit 1
npm test || exit 1

# Block hardcoded API keys in the changes about to be committed
if git diff --cached | grep -E "sk-(test|live)-"; then
    echo "API key found in staged changes. Read it from an environment variable instead."
    exit 1
fi

echo "All checks passed!"
exit 0`,
            ),
            createFileStructure("/src/main.js", "// Main application\nconsole.log('App starting...');"),
            createFileStructure(
                "/package.json",
                '{\n  "name": "quality-app",\n  "scripts": {\n    "test": "echo \\"Running tests...\\" && exit 0",\n    "lint": "echo \\"Checking code style...\\" && exit 0"\n  }\n}',
            ),
        ],
        git: createGitState({
            initialized: true,
            currentBranch: "main",
            branches: ["main"],
            commits: [
                {
                    // Hooks live inside .git, which Git never tracks: only the code is committed.
                    message: "Set up quality automation infrastructure",
                    files: ["/package.json", "/src/main.js"],
                },
            ],
            // Your unfinished change: the price feature works, but the key is pasted straight in.
            fileChanges: [
                {
                    path: "/src/main.js",
                    status: "modified",
                    content:
                        "// Main application\nconst apiKey = 'sk-test-51Hx9f2';\n\nconsole.log('App starting...');\nfetchPrices(apiKey);",
                },
            ],
        }),
    }),
});

const masteryLevel3 = createLevel({
    id: 3,
    name: "mastery.level3.name",
    description: "mastery.level3.description",
    objectives: [
        "mastery.level3.objective1",
        "mastery.level3.objective2",
        "mastery.level3.objective3",
        "mastery.level3.objective4",
    ],
    hints: ["mastery.level3.hint1", "mastery.level3.hint2", "mastery.level3.hint3", "mastery.level3.hint4"],
    requirementLogic: "all",
    requirements: [
        {
            id: "create-emergency-branch",
            command: "git switch",
            alternativeCommands: ["git checkout"],
            requiresArgs: ["-c"],
            description: "mastery.level3.requirement1.description",
            successMessage: "mastery.level3.requirement1.success",
        },
        createRequirement({
            command: "git cherry-pick",
            requiresArgs: ["any"],
            description: "mastery.level3.requirement2.description",
            successMessage: "mastery.level3.requirement2.success",
            id: "git-cherry-pick",
        }),
        createRequirement({
            command: "git tag",
            requiresArgs: ["-a"],
            description: "mastery.level3.requirement3.description",
            successMessage: "mastery.level3.requirement3.success",
            id: "git-tag",
        }),
        createRequirement({
            command: "git push",
            requiresArgs: ["--tags"],
            description: "mastery.level3.requirement4.description",
            successMessage: "mastery.level3.requirement4.success",
            id: "git-push",
        }),
    ],
    story: createStory({
        title: "mastery.level3.story.title",
        narrative: "mastery.level3.story.narrative",
        realWorldContext: "mastery.level3.story.realWorldContext",
        taskIntroduction: "mastery.level3.story.taskIntroduction",
    }),
    initialState: createInitialState({
        files: [
            createFileStructure(
                "/EMERGENCY.md",
                "# BLACK FRIDAY EMERGENCY RESPONSE\n\n## Status: CRITICAL\n\n### Issues:\n- Payment system failing\n- Checkout process broken\n- Performance degraded\n\n### Action Required:\n- Emergency rollback\n- Selective hotfix deployment\n- Customer communication",
            ),
            createFileStructure(
                "/src/payments/processor.js",
                "// Payment processor - BROKEN VERSION\nfunction processPayment(data) {\n  // BUG: This breaks on high load\n  return processAsync(data).catch(() => null);\n}",
            ),
            createFileStructure(
                "/src/checkout/cart.js",
                "// Shopping cart - PARTIALLY WORKING\nfunction calculateTotal(items) {\n  // Good implementation\n  return items.reduce((sum, item) => sum + item.price, 0);\n}",
            ),
        ],
        git: createGitState({
            initialized: true,
            currentBranch: "main",
            branches: ["main", "hotfix/payment-fix", "hotfix/performance", "hotfix/checkout"],
            // main is broken since the "performance optimizations". The checkout team already has
            // a fix on hotfix/checkout. The way out: branch from the last good commit and
            // cherry-pick only that fix onto it.
            commits: [
                {
                    message: "Working Black Friday preparation (GOOD)",
                    files: ["/src/payments/processor.js", "/src/checkout/cart.js"],
                    contents: {
                        "/src/payments/processor.js":
                            "// Payment processor - WORKING VERSION\nfunction processPayment(data) {\n  return processSync(data);\n}",
                    },
                },
                {
                    message: "Deploy performance optimizations (BROKEN)",
                    files: ["/src/payments/processor.js"],
                    contents: {
                        "/src/payments/processor.js":
                            "// Payment processor - BROKEN VERSION\nfunction processPayment(data) {\n  // BUG: This breaks on high load\n  return processAsync(data).catch(() => null);\n}",
                    },
                },
                {
                    message: "Emergency: Add monitoring and alerts",
                    files: ["/EMERGENCY.md"],
                },
                {
                    message: "Fix cart total rounding",
                    branch: "hotfix/checkout",
                    files: ["/src/checkout/cart.js"],
                    contents: {
                        "/src/checkout/cart.js":
                            "// Shopping cart\nfunction calculateTotal(items) {\n  const total = items.reduce((sum, item) => sum + item.price, 0);\n  return Math.round(total * 100) / 100;\n}",
                    },
                },
            ],
        }),
    }),
});

const masteryLevel4 = createLevel({
    id: 4,
    name: "mastery.level4.name",
    description: "mastery.level4.description",
    objectives: ["mastery.level4.objective1", "mastery.level4.objective2", "mastery.level4.objective3"],
    hints: ["mastery.level4.hint1", "mastery.level4.hint2", "mastery.level4.hint3"],
    requirementLogic: "all",
    requirements: [
        createRequirement({
            command: "git add",
            requiresArgs: ["any"],
            description: "mastery.level4.requirement1.description",
            successMessage: "mastery.level4.requirement1.success",
            id: "stage-forgotten-notes",
        }),
        createRequirement({
            command: "git commit",
            requiresArgs: ["--amend"],
            description: "mastery.level4.requirement2.description",
            successMessage: "mastery.level4.requirement2.success",
            id: "amend-release-commit",
        }),
        createRequirement({
            command: "git tag",
            requiresArgs: ["-a"],
            description: "mastery.level4.requirement3.description",
            successMessage: "mastery.level4.requirement3.success",
            id: "tag-release",
        }),
    ],
    story: createStory({
        title: "mastery.level4.story.title",
        narrative: "mastery.level4.story.narrative",
        realWorldContext: "mastery.level4.story.realWorldContext",
        taskIntroduction: "mastery.level4.story.taskIntroduction",
    }),
    initialState: createInitialState({
        files: [createFileStructure("/CHANGELOG.md", "# v3.0.0\n\n- New dashboard\n- Faster search")],
        git: createGitState({
            initialized: true,
            currentBranch: "main",
            branches: ["main"],
            commits: [
                {
                    message: "Prepare release v3.0.0",
                    files: ["/CHANGELOG.md"],
                },
            ],
            fileChanges: [
                {
                    path: "/docs/release-notes.md",
                    status: "untracked",
                    content: "# Release Notes v3.0.0\n\nHighlights:\n- Brand-new dashboard\n- Search is 3x faster",
                },
            ],
        }),
    }),
});

export const masteryLevels = {
    1: masteryLevel1,
    2: masteryLevel2,
    3: masteryLevel3,
    4: masteryLevel4,
};
