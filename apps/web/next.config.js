import path from "node:path";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",

  outputFileTracingRoot: path.resolve(
    process.cwd(),
    "../.."
  ),

  transpilePackages: [
    "@repo/ui",
    "@sitepulse/database",
    "@sitepulse/redis",
    "@sitepulse/queue",
    "@sitepulse/monitoring",
    "@sitepulse/validation",
  ],
};

export default nextConfig;