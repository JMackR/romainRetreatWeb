import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Parent repo has its own yarn.lock; pin Turbopack root to this app.
  turbopack: {
    root: process.cwd(),
  },
  /** HMR / dev assets when the browser uses 127.0.0.1 while Next reports localhost (or vice versa). */
  allowedDevOrigins: ["127.0.0.1"],
};

export default nextConfig;
