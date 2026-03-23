import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@hatch/ui", "@hatch/supabase", "@hatch/types"],
};

export default nextConfig;
