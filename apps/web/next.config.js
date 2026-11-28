/** @type {import('next').NextConfig} */
const nextConfig = {
     transpilePackages: ["@sitepulse/database",  "@sitepulse/redis",],
};

export default nextConfig;
