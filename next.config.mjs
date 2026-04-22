/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config) => {
    // better-sqlite3 is a native module; mark it external so Next doesn't try to bundle it
    config.externals = [...(config.externals || []), 'better-sqlite3'];
    return config;
  },
};

export default nextConfig;
