const { withGradleProperties, withAppBuildGradle, withDangerousMod } = require('expo/config-plugins');
const fs = require('node:fs/promises');
const path = require('node:path');
const { withSQLiteKeepRules } = require('./sqliteKeepRules.cjs');

module.exports = function withAndroidOptimization(config) {
  config = withDangerousMod(config, ['android', async mod => {
    const file = path.join(mod.modRequest.platformProjectRoot, 'app', 'proguard-rules.pro');
    const contents = await fs.readFile(file, 'utf8');
    await fs.writeFile(file, withSQLiteKeepRules(contents));
    return mod;
  }]);
  config = withGradleProperties(config, mod => {
    for (const key of [
      'android.enableMinifyInReleaseBuilds',
      'android.enableShrinkResourcesInReleaseBuilds',
    ]) {
      mod.modResults = mod.modResults.filter(item => item.key !== key);
      mod.modResults.push({ type: 'property', key, value: 'true' });
    }
    return mod;
  });
  return withAppBuildGradle(config, mod => {
    const contents = mod.modResults.contents;
    if (!contents.includes('proguard-android.txt') && !contents.includes('proguard-android-optimize.txt')) {
      throw new Error('Cannot locate the Android ProGuard defaults. Review the optimization plugin after upgrading Expo.');
    }
    mod.modResults.contents = contents.replaceAll('proguard-android.txt', 'proguard-android-optimize.txt');
    return mod;
  });
};
