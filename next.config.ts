import type { NextConfig } from 'next';

const config: NextConfig = {
  // The whole site is plain files, so any host can serve the "out" folder.
  output: 'export',
  images: { unoptimized: true },
  turbopack: { root: __dirname },
};
export default config;
