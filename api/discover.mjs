import { createDiscoverApp } from '../server.mjs';

const app = createDiscoverApp((req, res) => {
  const swipes = new Map();
  for (const item of (req.headers.cookie || '').split(';')) {
    const match = /^coy_swipe_([1-9]|[12][0-9]|30)=(like|pass)$/.exec(item.trim());
    if (match) swipes.set(Number(match[1]), match[2]);
  }
  return {
    list: () => Array.from(swipes, ([profile_id, decision]) => ({ profile_id, decision })),
    record(profileId, decision) {
      const previous = swipes.get(profileId);
      if (previous) return { created: false, decision: previous };
      res.cookie('coy_swipe_' + profileId, decision, {
        httpOnly: true, secure: process.env.VERCEL === '1', sameSite: 'strict', maxAge: 365 * 86400 * 1000,
      });
      return { created: true, decision };
    },
  };
});

export default function handler(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const route = url.pathname.split('/').pop() === 'discover' ? url.searchParams.get('route') : url.pathname.slice(1);
  if (!['feed', 'swipe', 'matches'].includes(route)) return res.status(404).json({ error: 'Route not found.' });
  req.url = '/' + route;
  return app(req, res);
}
