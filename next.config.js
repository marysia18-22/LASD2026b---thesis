/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    outputFileTracingIncludes: {
      '/api/certificates/*': [
        './data/edition.json',
        './data/committee.csv',
        './data/chairs.csv',
      ],
      '/api/publications': ['./data/lasd-publications.bib'],
    },
  },
  webpack: (config) => {
    config.resolve.alias.canvas = false
    return config
  },
}

module.exports = nextConfig
