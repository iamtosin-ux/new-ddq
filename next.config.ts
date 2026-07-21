import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  devIndicators: false,
}

export default nextConfig

// Enable getCloudflareContext() and Worker env (process.env secrets like
// POLICY_AUD / TEAM_DOMAIN / ANTHROPIC_API_KEY) during `next dev`, mirroring the
// deployed OpenNext Worker. No-op at build/deploy. Part of the Cloudflare deploy
// path — see open-next.config.ts and proxy.ts.
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare"
initOpenNextCloudflareForDev()
