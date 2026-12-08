// Finds the built Tauri app. Override with TAURI_APP=/full/path/to/app (or TAURI_APP_NAME=binary-name).
import fs from 'node:fs'; import path from 'node:path';
export function appPath(here, targetDir = 'target') {
  if (process.env.TAURI_APP) return path.resolve(process.env.TAURI_APP);
  const exe = process.platform === 'win32' ? '.exe' : ''; const root = path.resolve(here, '..'); const st = path.join(root, 'src-tauri');
  let name = process.env.TAURI_APP_NAME;
  if (!name) { const toml = fs.readFileSync(path.join(st, 'Cargo.toml'), 'utf8'); name = (toml.match(/\[\[bin\]\][^[]*?name\s*=\s*"([^"]+)"/) || toml.match(/\[package\][^[]*?name\s*=\s*"([^"]+)"/) || [])[1]; }
  if (!name) throw new Error('Could not read the app name from src-tauri/Cargo.toml. Set TAURI_APP_NAME.');
  const tries = [path.join(st, targetDir, 'debug', name + exe), path.join(root, targetDir, 'debug', name + exe), path.join(st, targetDir, 'release', name + exe)];
  return tries.find((p) => fs.existsSync(p)) || tries[0];
}
