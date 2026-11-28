/** @type {import('next').NextConfig} */
const nextConfig = {
     transpilePackages: ["@sitepulse/database",  "@sitepulse/redis", "@sitepulse/queue",],
};

export default nextConfig;
