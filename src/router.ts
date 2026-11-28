import { useEffect, useState } from 'react';

/**
 * ハッシュ方式の小さなルーター。
 *   #/                          → ホーム(AIツール選択)
 *   #/:toolId                   → カテゴリ一覧
 *   #/:toolId/c/:categoryId     → カテゴリ内スキル一覧
 *   #/:toolId/skills/:skillId   → スキル詳細
 */
export type Route =
  | { page: 'home' }
  | { page: 'tool'; toolId: string }
  | { page: 'category'; toolId: string; categoryId: string }
  | { page: 'skill'; toolId: string; skillId: string };

export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  if (parts.length === 0) return { page: 'home' };
  const [toolId, kind, id] = parts;
  if (kind === 'c' && id) return { page: 'category', toolId, categoryId: id };
  if (kind === 'skills' && id) return { page: 'skill', toolId, skillId: id };
  return { page: 'tool', toolId };
}

export const href = {
  home: () => '#/',
  tool: (toolId: string) => `#/${encodeURIComponent(toolId)}`,
  category: (toolId: string, categoryId: string) => `#/${encodeURIComponent(toolId)}/c/${encodeURIComponent(categoryId)}`,
  skill: (toolId: string, skillId: string) => `#/${encodeURIComponent(toolId)}/skills/${encodeURIComponent(skillId)}`,
};

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  useEffect(() => {
    const on = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
