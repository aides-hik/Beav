import {createHash} from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const templateDir = path.resolve(scriptDir, '../assets/code-motion');
const target = process.argv[2] && path.resolve(process.argv[2]);
if (!target) {
  throw new Error('Usage: node new-code-motion.mjs <new-project-directory>');
}
try {
  await fs.access(target);
  throw new Error(`Destination already exists: ${target}`);
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
await fs.mkdir(path.dirname(target), {recursive: true});
await fs.cp(templateDir, target, {recursive: true, errorOnExist: true, force: false});

const exists = (file) => fs.access(file).then(() => true, () => false);

// A source checkout already has compatible packages. Reuse it without writing
// dependencies into the user's video project.
const sourceModules = path.resolve(scriptDir, '../../../node_modules');
if (await exists(path.join(sourceModules, '@remotion', 'renderer'))) {
  await fs.symlink(sourceModules, path.join(target, 'node_modules'), 'junction');
  console.log(`Created ${target} with local Remotion dependencies`);
} else if (process.env.BEAV_TOOLCHAIN_HOME) {
  // Installed apps share one runtime per dependency set in the toolchain home
  // (Remotion packages plus the Chrome Headless Shell it downloads into
  // node_modules/.remotion, about 400 MB), so each video project only links to it.
  const manifest = await fs.readFile(path.join(templateDir, 'package.json'), 'utf8');
  const dependencies = JSON.stringify(JSON.parse(manifest).dependencies);
  const digest = createHash('sha256').update(dependencies).digest('hex').slice(0, 12);
  const shared = path.join(process.env.BEAV_TOOLCHAIN_HOME, 'node', `remotion-${digest}`);
  await fs.mkdir(path.join(shared, 'node_modules'), {recursive: true});
  if (!(await exists(path.join(shared, 'package.json')))) {
    await fs.writeFile(path.join(shared, 'package.json'), manifest);
  }
  await fs.symlink(path.join(shared, 'node_modules'), path.join(target, 'node_modules'), 'junction');
  if (await exists(path.join(shared, 'node_modules', '@remotion', 'renderer'))) {
    console.log(`Created ${target} linked to the shared Remotion runtime ${shared}`);
  } else {
    console.log(
      `Created ${target} linked to the shared Remotion runtime ${shared}. ` +
        `It is not installed yet: run the package install once in ${shared}, not in the project.`,
    );
  }
} else {
  console.log(`Created ${target}. Run pnpm install there before rendering.`);
}
