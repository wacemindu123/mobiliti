// Fails when a phone package is not the version this Expo release was built with.
// Expo ships that list inside the expo package, so this needs no internet.
import { createRequire } from 'node:module';
const require = createRequire(new URL('../MobilitiExpo/package.json', import.meta.url));
const semver = require('semver');
const wanted = require('expo/bundledNativeModules.json');
const { dependencies } = require('./package.json');

// Older mismatches. Remove each one once `npx expo install --fix` has moved it.
const known = new Set([
  '@react-native-async-storage/async-storage',
  'expo-file-system',
  'expo-secure-store',
  'react-native-gesture-handler',
  'react-native-safe-area-context',
]);

const checked = Object.keys(dependencies).filter((name) => wanted[name]);
if (checked.length < 5) throw new Error(`only ${checked.length} packages to compare: has Expo moved its list?`);
let failed = false;
for (const name of checked) {
  const installed = require(`./node_modules/${name}/package.json`).version;
  const ok = semver.satisfies(installed, wanted[name]);
  if (ok === known.has(name)) {
    failed = true;
    console.error(ok
      ? `${name} is fixed: take it out of the known list in scripts/check-expo-versions.mjs`
      : `${name} ${installed} does not fit this Expo version, which needs ${wanted[name]}. Run: npx expo install ${name}`);
  }
}
process.exit(failed ? 1 : 0);
