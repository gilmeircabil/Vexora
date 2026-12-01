export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Proxy all /api/* requests directly to the Render backend
    if (url.pathname.startsWith('/api')) {
      const backendOrigin = (
        env.BACKEND_URL || 'https://vexora-backend-ilhn.onrender.com'
      ).replace(/\/+$/, '');
      const targetUrl = new URL(url.pathname + url.search, backendOrigin);

      // Clone original headers and forward to backend
      const headers = new Headers(request.headers);
      headers.set('Host', targetUrl.host);
      headers.set('X-Forwarded-Proto', 'https');
      headers.set('X-Forwarded-Host', url.host);

      const hasBody = request.method !== 'GET' && request.method !== 'HEAD';

      try {
        const backendRequest = new Request(targetUrl.toString(), {
          method: request.method,
          headers,
          body: hasBody ? request.body : undefined,
          redirect: 'follow',
          duplex: 'half',
        });

        return await fetch(backendRequest);
      } catch (proxyErr) {
        return new Response(
          JSON.stringify({
            success: false,
            error: 'Backend proxy error: ' + (proxyErr?.message || 'Failed to reach origin server'),
          }),
          {
            status: 502,
            headers: { 'Content-Type': 'application/json' },
          },
        );
      }
    }

    // Serve static client assets with SPA fallback
    return env.ASSETS.fetch(request);
  },
};
