import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@prisma/client", "@prisma/adapter-pg", "pg", "@supabase/supabase-js", "@supabase/ssr"],
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
