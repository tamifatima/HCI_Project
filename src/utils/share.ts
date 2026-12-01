export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

/** Share text with the Web Share API, falling back to the clipboard. */
export async function shareText(title: string, text: string): Promise<ShareOutcome> {
  const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
  if (nav.share) {
    try {
      await nav.share({ title, text });
      return 'shared';
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return 'cancelled';
    }
  }
  try {
    await navigator.clipboard.writeText(`${title}\n\n${text}`);
    return 'copied';
  } catch {
    return 'failed';
  }
}
