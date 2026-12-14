/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: '*.r2.cloudflarestorage.com' },
      { protocol: 'https', hostname: '*.r2.dev' },
      { protocol: 'https', hostname: '*.cloudflarestorage.com' },
      { protocol: 'https', hostname: 'media.predictionsmarketfans.com' },
    ],
  },
  experimental: {
    // Ensure the OG-image fonts in /assets are bundled with serverless functions
    outputFileTracingIncludes: {
      '/**': ['./assets/**'],
    },
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          // Clickjacking protection (esp. the admin panel)
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          // Force HTTPS once a browser has seen the site
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
          // Don't leak full URLs to third parties via Referer
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          // No browser features needed (mic/camera/etc)
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
          // Baseline CSP: keeps object/base-uri locked while allowing the
          // inline + third-party scripts the site genuinely needs (AdSense,
          // Clarity, Next hydration). Report-Only so nothing can break.
          {
            key: 'Content-Security-Policy-Report-Only',
            value:
              "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https:; style-src 'self' 'unsafe-inline' https:; img-src 'self' https: data: blob:; font-src 'self' https: data:; connect-src 'self' https:; frame-src https:; object-src 'none'; base-uri 'self'",
          },
        ],
      },
      {
        // Explicit edge + browser caching for static free tool & calculator pages
        source: '/tools/:path(kalshi-combo-calculator|kalshi-fee-calculator)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400' },
        ],
      },
      {
        source: '/tools',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400' },
        ],
      },
      {
        // Embeddable widgets (/embed/*) must be frameable by third-party
        // sites. A CSP frame-ancestors directive overrides the global
        // X-Frame-Options in every modern browser, so only these paths
        // become embeddable while the rest of the site stays protected.
        source: '/embed/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: 'frame-ancestors *' },
        ],
      },
      {
        // Keep generated OG & social card routes out of Google Search Console indexing reports
        source: '/:path*/og',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        source: '/:path*/opengraph-image',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        source: '/opengraph-image',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        source: '/twitter-image',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        // Prevent Cloudflare edge HTML rewriting (e.g. Web Analytics beacon.min.js)
        // from mutating OpenAI domain verification HTML bytes.
        source: '/openai-business-profile-ed201781d376ed6ff0440ab40803e10c6f08004842d6ecf5bd52da6fb2dd2d5d.html',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate, no-transform' },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // Article renamed (slug + category) - Google still has the old URL indexed.
      {
        source: '/political-markets/polymarket-lp-rewards-explained(.*)',
        destination: '/prediction-markets/polymarket-lp-rewards-guide',
        permanent: true,
      },
      // Slug renamed by user in admin: understanding-liquidity-in-prediction-markets-why-it-matters -> kalshi-polymarket
      {
        source: '/economic-analysis/understanding-liquidity-in-prediction-markets-why-it-matters',
        destination: '/economic-analysis/understanding-liquidity-in-kalshi-polymarket',
        permanent: true,
      },
      {
        source: '/articles/understanding-liquidity-in-prediction-markets-why-it-matters',
        destination: '/economic-analysis/understanding-liquidity-in-kalshi-polymarket',
        permanent: true,
      },
      // Combos content consolidation: duplicate step-by-step articles redirect into main guide.
      {
        source: '/articles/how-kalshi-combos-actually-work-step-by-step',
        destination: '/platform-reviews/how-do-kalshi-combos-work-the-complete-guide-to-kalshi-combo-bets-parlays-rules-',
        permanent: true,
      },
      {
        source: '/research/how-kalshi-combos-actually-work-step-by-step',
        destination: '/platform-reviews/how-do-kalshi-combos-work-the-complete-guide-to-kalshi-combo-bets-parlays-rules-',
        permanent: true,
      },
      // GSC 5xx & 404 cleanup: moved Pronostyx Bitcoin & two-sided trading posts -> live Bitcoin Pronostyx guide
      {
        source: '/crypto-sentiment/pronostyx-bitcoin-prediction-market-two-sided-trading',
        destination: '/crypto-sentiment/how-to-trade-bitcoin-crypto-prediction-markets-pronostyx',
        permanent: true,
      },
      {
        source: '/strategy/two-sided-bitcoin-prediction-market-trading-pronostyx-yes-no-contracts',
        destination: '/crypto-sentiment/how-to-trade-bitcoin-crypto-prediction-markets-pronostyx',
        permanent: true,
      },
      // GSC 404 cleanup: old sports arbitrage paths -> live arbitrage calculator & scanner guide
      {
        source: '/articles/5-cross-platform-sports-arbitrage-strategies-polymarket-kalshi',
        destination: '/how-to-guides/kalshi-arbitrage-calculator-finder-polymarket-scanner',
        permanent: true,
      },
      {
        source: '/prediction-markets/5-cross-platform-sports-arbitrage-strategies-polymarket-kalshi',
        destination: '/how-to-guides/kalshi-arbitrage-calculator-finder-polymarket-scanner',
        permanent: true,
      },
      // GSC 404 cleanup: truncated & old 5-minute BTC trader analysis slugs -> live verified analysis slug
      {
        source: '/crypto-sentiment/how-a-polymarket-trader-made-14000-on-btc-5-minute-markets-a-verified-api-analys',
        destination: '/crypto-sentiment/polymarket-btc-5-minute-markets-verified-analysis',
        permanent: true,
      },
      {
        source: '/crypto-sentiment/how-a-polymarket-trader-made-14000-on-btc-5-minute-markets-a-verified-api-analysis',
        destination: '/crypto-sentiment/polymarket-btc-5-minute-markets-verified-analysis',
        permanent: true,
      },
      // GSC 404 cleanup: legacy 2024 political post -> live evergreen political prediction markets guide
      {
        source: '/articles/political-prediction-markets-2024-what-changed',
        destination: '/political-markets/election-prediction-markets-how-to-trade-political-events',
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;


