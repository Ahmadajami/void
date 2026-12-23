// Capture support before the router's compatibility fallback is installed.
export const nativeObserver = typeof IntersectionObserver === 'function';
