import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@agentic-labs/voice-core",
    "@google/genai",
    "@vetaui/foundations",
    "@vetaui/atoms",
    "@vetaui/molecules",
  ],
};

export default nextConfig;
