import type { MetadataRoute } from "next";
import { buildWebManifest } from "~/lib/pwa/webManifest";

export const dynamic = "force-static";

// NEXT_PUBLIC_BASE_PATH is set by next.config.js from the same rule as the router's basePath.
export default function manifest(): MetadataRoute.Manifest {
    return buildWebManifest(process.env.NEXT_PUBLIC_BASE_PATH ?? "");
}
