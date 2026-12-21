const nextConfig = { reactStrictMode: true, devIndicators: false };

if (process.env.DECEMBER_STATIC_PREVIEW === '1') {
  nextConfig.output = 'export';
  nextConfig.trailingSlash = true;
}

export default nextConfig;
