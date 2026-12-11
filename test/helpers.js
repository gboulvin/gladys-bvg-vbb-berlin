// Fake VBB API: tests never touch the network.
export const NOW = Date.now();

export function departure(over = {}) {
  return {
    tripId: over.tripId ?? `trip-${over.line ?? 'U2'}-${over.min ?? 3}`,
    plannedWhen: new Date(NOW + (over.min ?? 3) * 60_000).toISOString(),
    when: new Date(NOW + ((over.min ?? 3) + (over.delay ?? 0)) * 60_000).toISOString(),
    delay: (over.delay ?? 0) * 60,
    direction: over.direction ?? 'Pankow',
    line: { name: over.line ?? 'U2', product: over.product ?? 'subway' },
    cancelled: over.cancelled,
  };
}

/** A fetch answering the three endpoints the integration uses. */
export function fakeFetch(departures = [departure()]) {
  const calls = [];
  const impl = async (url) => {
    const u = new URL(url);
    calls.push(u);
    if (u.pathname.endsWith('/departures')) return json({ departures });
    if (u.pathname === '/locations') {
      return json([
        { type: 'stop', id: '900100003', name: 'S+U Alexanderplatz' },
        { type: 'location', id: 'x' },
      ]);
    }
    return json({ type: 'stop', id: '900100003', name: 'S+U Alexanderplatz' });
  };
  impl.calls = calls;
  return impl;
}

const json = (body) => ({ ok: true, status: 200, json: async () => body });
