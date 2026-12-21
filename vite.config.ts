import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

const DB_DIR = path.resolve(__dirname, 'database');
const DB_FILE = path.resolve(DB_DIR, 'projects_archive.json');

function localFileDatabasePlugin() {
  return {
    name: 'local-file-database',
    configureServer(server: any) {
      server.middlewares.use('/api/archive-db', (req: any, res: any, next: any) => {
        try {
          if (!fs.existsSync(DB_DIR)) {
            fs.mkdirSync(DB_DIR, { recursive: true });
          }

          if (req.method === 'GET') {
            if (fs.existsSync(DB_FILE)) {
              const raw = fs.readFileSync(DB_FILE, 'utf-8');
              res.setHeader('Content-Type', 'application/json');
              res.statusCode = 200;
              res.end(raw);
            } else {
              res.setHeader('Content-Type', 'application/json');
              res.statusCode = 200;
              res.end(JSON.stringify({ projects: [], updatedAt: null }));
            }
            return;
          }

          if (req.method === 'POST') {
            let body = '';
            req.on('data', (chunk: any) => {
              body += chunk.toString();
            });
            req.on('end', () => {
              try {
                const parsed = JSON.parse(body);
                const payload = {
                  updatedAt: new Date().toISOString(),
                  totalProjects: Array.isArray(parsed.projects) ? parsed.projects.length : 0,
                  projects: Array.isArray(parsed.projects) ? parsed.projects : [],
                };
                fs.writeFileSync(DB_FILE, JSON.stringify(payload, null, 2), 'utf-8');
                res.setHeader('Content-Type', 'application/json');
                res.statusCode = 200;
                res.end(
                  JSON.stringify({
                    ok: true,
                    updatedAt: payload.updatedAt,
                    dbPath: 'database/projects_archive.json',
                  })
                );
              } catch (err: any) {
                res.statusCode = 400;
                res.end(JSON.stringify({ ok: false, error: err?.message || 'Invalid JSON' }));
              }
            });
            return;
          }

          next();
        } catch (err: any) {
          res.statusCode = 500;
          res.end(JSON.stringify({ ok: false, error: err?.message || 'Server error' }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localFileDatabasePlugin()],
  server: {
    port: 5173,
    host: true,
  },
});
