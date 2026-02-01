import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Ensure Next traces files from this folder when workspace has multiple lockfiles */
  outputFileTracingRoot: path.join(__dirname),
};

export default nextConfig;
