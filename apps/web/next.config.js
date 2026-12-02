/** @type {import('next').NextConfig} */
const nextConfig = {
     transpilePackages: ["@sitepulse/database",  "@sitepulse/redis", "@sitepulse/queue", "@sitepulse/validation"],
};

export default nextConfig;
