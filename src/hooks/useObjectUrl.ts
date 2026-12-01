import { useEffect, useState } from 'react';

/** Turn a Blob (or plain URL string) into a URL usable in <img>, revoking it on cleanup. */
export function useObjectUrl(src: Blob | string | undefined | null): string | undefined {
  const [url, setUrl] = useState<string | undefined>(typeof src === 'string' ? src : undefined);
  useEffect(() => {
    if (!src) return setUrl(undefined);
    if (typeof src === 'string') return setUrl(src);
    const u = URL.createObjectURL(src);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [src]);
  return url;
}
