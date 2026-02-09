import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone', // reduce image size to ~100mb
  reactCompiler: true,
};

export default nextConfig;
