// backend/scripts/measureCache.js
// Measures GET /api/v1/hubs response times across 3 sequential requests.
// Run after restarting the backend (or toggling a hub) so Request 1 is a cache MISS and Requests 2-3 are HITs.
require('dotenv').config();

const BASE_URL = `http://localhost:${process.env.PORT || 5000}/api/v1`;

async function measureCache() {
  console.log(`Measuring cache performance on ${BASE_URL}/hubs ...\n`);

  for (let i = 1; i <= 3; i += 1) {
    const start = performance.now();
    const res = await fetch(`${BASE_URL}/hubs`);
    await res.json();
    const elapsedMs = (performance.now() - start).toFixed(2);
    const cacheStatus = res.headers.get('x-cache') || 'UNKNOWN';

    console.log(`Request ${i} | X-Cache: ${cacheStatus.padEnd(4)} | Time: ${elapsedMs} ms`);
  }
}

measureCache().catch((err) => {
  console.error('Failed to measure cache (is the backend running?):', err.message);
  process.exit(1);
});
