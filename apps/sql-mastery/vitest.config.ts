import path from "path";
import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        globals: true,
        environment: "jsdom",
        setupFiles: ["./src/test/setup.ts"],
        include: ["src/**/*.test.{ts,tsx}"],
        // The content checks run every level's solution in real SQLite (WASM), which takes a moment.
        testTimeout: 20_000,
    },
    resolve: {
        alias: { "~": path.resolve(__dirname, "./src") },
    },
});
