import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@agentic-labs/agents-core",
    "@vetaui/foundations",
    "@vetaui/atoms",
    "@vetaui/molecules",
    "@vetaui/organisms",
    "@vetaui/forms-kit",
  ],
};

export default nextConfig;
