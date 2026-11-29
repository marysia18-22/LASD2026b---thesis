/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    outputFileTracingIncludes: {
      '/api/certificates/*': [
        './data/edition.json',
        './data/committee.csv',
        './data/chairs.csv',
        './certificate/fonts/NotoSans-Regular.ttf',
        './certificate/fonts/NotoSans-Bold.ttf',
        './node_modules/pdfkit/js/standard-fonts/**/*',
        './public/ais.png',
        './public/ACM_logo.png',
        './public/sig-1.png',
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
