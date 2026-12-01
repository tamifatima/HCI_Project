// Minimal hash router. Hash routing keeps the app working from any static host
// and from the service-worker cache without server rewrites.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export interface RouteMatch {
  params: Record<string, string>;
}

/** Match "/history/:id" style patterns against a path. Exported for unit tests. */
export function matchPath(pattern: string, path: string): RouteMatch | null {
  const p = pattern.split('/').filter(Boolean);
  const a = path.split('/').filter(Boolean);
  if (p.length !== a.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < p.length; i++) {
    if (p[i].startsWith(':')) params[p[i].slice(1)] = decodeURIComponent(a[i]);
    else if (p[i] !== a[i]) return null;
  }
  return { params };
}

export function parseHash(hash: string): { path: string; query: URLSearchParams } {
  const raw = hash.replace(/^#/, '') || '/';
  const [path, qs = ''] = raw.split('?');
  return { path: path || '/', query: new URLSearchParams(qs) };
}

interface RouterValue {
  path: string;
  query: URLSearchParams;
  navigate: (to: string, opts?: { replace?: boolean }) => void;
  back: (fallback?: string) => void;
}

const RouterContext = createContext<RouterValue | null>(null);
const DEPTH_KEY = 'fasaldoc.navDepth';

export function RouterProvider({ children }: { children: ReactNode }) {
  const [loc, setLoc] = useState(() => parseHash(window.location.hash));

  useEffect(() => {
    const onChange = () => setLoc(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    window.addEventListener('popstate', onChange);
    return () => {
      window.removeEventListener('hashchange', onChange);
      window.removeEventListener('popstate', onChange);
    };
  }, []);

  const navigate = useCallback((to: string, opts?: { replace?: boolean }) => {
    const target = '#' + to;
    // Each in-app history entry records its depth so "Back" never leaves the app.
    const depth = Number((window.history.state as { [DEPTH_KEY]?: number } | null)?.[DEPTH_KEY] || 0);
    if (opts?.replace) window.history.replaceState({ [DEPTH_KEY]: depth }, '', target);
    else window.history.pushState({ [DEPTH_KEY]: depth + 1 }, '', target);
    setLoc(parseHash(target));
    // Move focus to the main region so screen-reader and keyboard users land on new content.
    requestAnimationFrame(() => {
      const main = document.getElementById('main');
      main?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
  }, []);

  const back = useCallback(
    (fallback = '/home') => {
      const depth = Number((window.history.state as { [DEPTH_KEY]?: number } | null)?.[DEPTH_KEY] || 0);
      if (depth > 0) {
        window.history.back();
      } else {
        navigate(fallback, { replace: true });
      }
    },
    [navigate],
  );

  const value = useMemo(() => ({ ...loc, navigate, back }), [loc, navigate, back]);
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterValue {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be used inside RouterProvider');
  return ctx;
}

/** Accessible link that uses the router. */
export function Link({
  to,
  children,
  className,
  ariaLabel,
  replace,
}: {
  to: string;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  replace?: boolean;
}) {
  const { navigate } = useRouter();
  return (
    <a
      href={'#' + to}
      aria-label={ariaLabel}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        navigate(to, { replace });
      }}
    >
      {children}
    </a>
  );
}
