// Builds a small, renderable zip holding the engine and ONE episode.
import fs from 'node:fs';
import path from 'node:path';
import {zipSync, strToU8} from 'fflate';

const EXAMPLES = new Set(['01_example', '_template', '02_still_test', '03_motion_demo', '04_river_demo']);

export function latestEpisode() {
  const all = fs.readdirSync('src/videos').filter((n) => !EXAMPLES.has(n) && fs.statSync(path.join('src/videos', n)).isDirectory());
  return all.sort((a, b) => a.localeCompare(b, 'en', {numeric: true})).pop() ?? null;
}

// One frame at a time at low priority, so an old PC stays usable. Falls back to software WebGL if the GPU fails.
const bat = (video, comp, range, out) => {
  const render = (gl) => `start "" /low /b /wait cmd /c npx remotion render src/index.ts ${comp} ${out} ${range}--concurrency=1 --gl=${gl}`;
  return [
    '@echo off', 'cd /d "%~dp0"',
    'where node >nul 2>nul || (echo Please install Node.js LTS from nodejs.org, then run this file again. & pause & exit /b 1)',
    'if not exist node_modules call npm ci',
    'if errorlevel 1 (echo Install failed. Take a photo of this window. & pause & exit /b 1)',
    `set VIDEO=${video}`, 'set REMOTION_LOOK=full',
    'echo Start: %time%',
    render('angle'),
    `if errorlevel 1 ${render('swangle')}`,
    'if errorlevel 1 (echo Render failed. Take a photo of this window. & pause & exit /b 1)',
    'echo End: %time%',
    'explorer out', 'pause', ''].join('\r\n');
};

const README = `\uFEFFរបៀប Render (Windows)
1. ដំឡើង Node.js LTS ពី https://nodejs.org (ធ្វើតែម្តង) រួច Restart កុំព្យូទ័រ។
2. Right-click file ZIP > Extract All។
3. បើក folder ដែលបាន Extract ហើយចុចពីរដងលើ RENDER.bat។
4. ចុច TEST_5_SECONDS.bat សិន ដើម្បីវាស់ល្បឿន។ បើបាន ទើបចុច RENDER.bat។ រង់ចាំ។ លើកដំបូងត្រូវការ internet ដើម្បីទាញកម្មវិធី។
5. វីដេអូនៅ out\\video.mp4។
បើមាន Error ថតរូបផ្ទាំងខ្មៅផ្ញើទៅ AI។
`;

export function buildPack(video) {
  if (!/^[\w-]+$/.test(video) || !fs.existsSync(path.join('src/videos', video, 'stage.ts'))) throw new Error('unknown episode: ' + video);
  const files = {
    'TEST_5_SECONDS.bat': strToU8(bat(video, 'Preview', '--frames=0-149 ', 'out\\test.mp4')),
    'RENDER.bat': strToU8(bat(video, 'Video', '', 'out\\video.mp4')),
    'README_KHMER.txt': strToU8(README)};
  const add = (p) => {
    if (!fs.existsSync(p)) return;
    if (fs.statSync(p).isDirectory()) fs.readdirSync(p).forEach((n) => add(path.posix.join(p, n)));
    else files[p] = fs.readFileSync(p);
  };
  ['package.json', 'package-lock.json', 'tsconfig.json', 'remotion.config.ts', 'src/index.ts', 'src/Root.tsx', 'src/engine',
    `src/videos/${video}`, `public/${video}`].forEach(add);
  return Buffer.from(zipSync(files));
}
