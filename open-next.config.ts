import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Core Platform Prototype — OpenNext for Cloudflare.
//
// Pure SSR app (server components + server actions, no ISR), so the default
// incremental cache is fine. We deliberately do NOT wire an R2 incremental
// cache: the Vega prototype `/api/cf` deploy proxy default-denies R2 bucket
// provisioning, so an R2 binding can't be self-served here (tracked in
// prototypes/REQUESTS.md).
export default defineCloudflareConfig({});
