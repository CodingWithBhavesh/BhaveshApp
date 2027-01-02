export function register() {
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    const base = new URL(import.meta.env.BASE_URL, location.origin);
    navigator.serviceWorker.register(new URL('service-worker.js', base), {
      scope: base.pathname,
    }).catch(() => { /* Offline mode is optional; the online app still works. */ });
  }
}
