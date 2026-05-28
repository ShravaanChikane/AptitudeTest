import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    output: 'export', // Forces static HTML export
    images: {
        unoptimized: true, // GitHub Pages does not support default Next.js image optimization
    },
    basePath: '/AptitudeTest',
};

export default nextConfig;
