const { defineConfig } = require('eslint/config');
const expo = require('eslint-config-expo/flat');

module.exports = defineConfig([
  { ignores: ['dist/*', 'ios/*', 'android/*'] },
  expo,
  {
    // Errors, not warnings, so the older ones can be listed in
    // eslint-suppressions.json and any new one fails.
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { caughtErrors: 'none' }],
      'react-hooks/exhaustive-deps': 'error',
    },
  },
]);
