import { useEffect, useState } from 'react';

import { loadPages, storyPages, type Page } from '@/lib/data';

/** Kitabın sayfaları; klasiklerde dosya yüklenene kadar null. Yüklenemezse boş liste. */
export function usePages(id: string): Page[] | null {
  const [loaded, setLoaded] = useState<{ id: string; pages: Page[] } | null>(null);
  const ready = storyPages(id);

  useEffect(() => {
    if (storyPages(id)) return;
    let alive = true;
    loadPages(id).then(
      (pages) => alive && setLoaded({ id, pages }),
      () => alive && setLoaded({ id, pages: [] }),
    );
    return () => {
      alive = false;
    };
  }, [id]);

  return ready ?? (loaded?.id === id ? loaded.pages : null);
}
