// Security utilities - prevent DevTools exposure of sensitive data

const isProduction = typeof window !== 'undefined' &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1' &&
  !window.location.hostname.endsWith('.local');

// Disable console in production
if (isProduction && typeof window !== 'undefined') {
  const noop = () => {};
  console.log = noop;
  console.warn = noop;
  console.info = noop;
  console.debug = noop;
  console.error = noop;
  console.trace = noop;
  console.time = noop;
  console.timeEnd = noop;
  console.table = noop;
}

// Prevent running in iframes (clickjacking protection)
if (typeof window !== 'undefined' && window !== window.top) {
  window.top!.location = window.self.location;
}

// Prevent debugger attachment in production
if (isProduction && typeof window !== 'undefined') {
  const suspiciousTime = 100;

  const checkDebugger = () => {
    const start = performance.now();
    debugger;
    const end = performance.now();

    if (end - start > suspiciousTime) {
      sessionStorage.clear();
      sessionStorage.removeItem('admin-token');
      sessionStorage.removeItem('admin-email');
      sessionStorage.removeItem('admin-username');
      window.location.href = '/';
    }
  };

  try {
    setInterval(checkDebugger, 1000);
  } catch (e) {
    // Continue silently
  }
}

// Secure token storage (alternative to localStorage when needed)
export const secureStorage = {
  set: (key: string, value: string) => {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      sessionStorage.setItem(key, value);
    }
  },
  get: (key: string): string | null => {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return sessionStorage.getItem(key);
    }
    return null;
  },
  remove: (key: string) => {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      sessionStorage.removeItem(key);
    }
  },
};

// Sanitize data to prevent XSS
export const sanitize = (input: string): string => {
  const div = document.createElement('div');
  div.textContent = input;
  return div.innerHTML;
};
