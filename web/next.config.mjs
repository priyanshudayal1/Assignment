const API_URL = process.env.API_URL || "http://localhost:4000";

/** The browser only ever talks to this origin; /api is forwarded to Express. */
export default {
  // Stops `next dev` from writing AGENTS.md into the project.
  agentRules: false,
  rewrites: async () => [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }],
  // Compression would hold back the streamed answer.
  compress: false,
  // Embedding a large file can take longer than the 30 second default.
  experimental: { proxyTimeout: 120_000 },
};
