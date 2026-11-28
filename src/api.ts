import { useEffect, useState } from 'react';
import type { Skill, ToolSkillsResponse, ToolsResponse } from './types';

async function get<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${(await res.json().catch(() => ({}))).error ?? res.statusText}`);
  return res.json();
}

export const api = {
  tools: () => get<ToolsResponse>('/api/tools'),
  toolSkills: (toolId: string) => get<ToolSkillsResponse>(`/api/tools/${encodeURIComponent(toolId)}/skills`),
  skill: (toolId: string, skillId: string) =>
    get<Skill>(`/api/tools/${encodeURIComponent(toolId)}/skills/${encodeURIComponent(skillId)}`),
};

export function useFetch<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<{ data?: T; error?: string; loading: boolean }>({ loading: true });
  useEffect(() => {
    let alive = true;
    setState({ loading: true });
    fn().then(
      (data) => alive && setState({ data, loading: false }),
      (e) => alive && setState({ error: String(e.message ?? e), loading: false }),
    );
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return state;
}
