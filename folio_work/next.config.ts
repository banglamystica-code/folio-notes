import type { NextConfig } from 'next';
const isOfflineMobile = process.env.NEXT_PUBLIC_OFFLINE_MODE === 'true';
const nextConfig: NextConfig = { ...(isOfflineMobile ? { output: 'export' as const, images: { unoptimized: true } } : {}) };
export default nextConfig;
