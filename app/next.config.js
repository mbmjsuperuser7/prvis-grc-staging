/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: { unoptimized: true },
  typescript: { ignoreBuildErrors: true },
  eslint:     { ignoreDuringBuilds: true },
  transpilePackages: ['@prvis/pbac', '@prvis/entitlements', '@prvis/db', '@prvis/geo-region', '@prvis/storage'],
  experimental: {
    serverComponentsExternalPackages: ['mongodb'],
  },
  webpack: (config, { isServer }) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      'kerberos': false,
      '@mongodb-js/zstd': false,
      '@aws-sdk/credential-providers': false,
      'gcp-metadata': false,
      'snappy': false,
      'aws4': false,
      'mongodb-client-encryption': false,
    }
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        child_process: false,
        fs: false,
        'fs/promises': false,
        net: false,
        tls: false,
        dns: false,
      }
    }
    return config
  },
}
module.exports = nextConfig
