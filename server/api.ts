import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';
import type { ToolSkillsResponse, ToolsResponse } from '../shared/types';
import { DEMO } from './config';
import { categoriesFor, scanAll, scanOne, toSummary } from './skills';

function send(res: ServerResponse, status: number, data: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

/**
 * GET /api/tools
 * GET /api/tools/:toolId/skills
 * GET /api/tools/:toolId/skills/:skillId
 * 毎回ディスクを読み直すので、SKILL.md を足したらブラウザを再読み込みするだけで反映される。
 */
function handle(req: IncomingMessage, res: ServerResponse, next: () => void) {
  const url = new URL(req.url ?? '/', 'http://localhost');
  const parts = url.pathname.split('/').filter(Boolean).map(decodeURIComponent);
  if (parts[0] !== 'api') return next();
  if (req.method !== 'GET') return send(res, 405, { error: 'method not allowed' });

  try {
    if (parts.length === 2 && parts[1] === 'tools') {
      const all = scanAll();
      const body: ToolsResponse = {
        demo: DEMO,
        totalSkills: all.reduce((n, t) => n + t.skills.length, 0),
        tools: all.map((t) => t.tool),
      };
      return send(res, 200, body);
    }
    if (parts[1] === 'tools' && parts[3] === 'skills' && (parts.length === 4 || parts.length === 5)) {
      const result = scanOne(parts[2]);
      if (!result) return send(res, 404, { error: 'tool not found' });
      if (parts.length === 5) {
        const skill = result.skills.find((s) => s.id === parts[4]);
        return skill ? send(res, 200, skill) : send(res, 404, { error: 'skill not found' });
      }
      const skills = result.skills.map(toSummary);
      const body: ToolSkillsResponse = { demo: DEMO, tool: result.tool, categories: categoriesFor(skills, result.defs), skills };
      return send(res, 200, body);
    }
    return send(res, 404, { error: 'not found' });
  } catch (e) {
    console.error('[skills-board]', e);
    return send(res, 500, { error: String(e) });
  }
}

export function skillsApi(): Plugin {
  return {
    name: 'skills-board-api',
    configureServer(server) {
      server.middlewares.use(handle);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handle);
    },
  };
}
