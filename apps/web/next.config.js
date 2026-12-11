/** @type {import('next').NextConfig} */
const nextConfig = {
     output: "standalone",
     outputFileTracingRoot: path.resolve(
          process.cwd(),
          "../.."
     ),
     transpilePackages: ["@sitepulse/database", "@sitepulse/redis", "@sitepulse/queue", "@sitepulse/validation"],
};

export default nextConfig;
