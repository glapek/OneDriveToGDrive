module.exports = [
  {
    files: ["**/*.{js,jsx}"],
    languageOptions: {
      ecmaVersion: 2021,
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: {
          jsx: true
        }
      }
    },
    plugins: {
      react: require('eslint-plugin-react')
    },
    rules: {
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      'react/react-in-jsx-scope': 'off',
      'react/prop-types': 'warn'
    },
    settings: {
      react: { version: 'detect' }
    }
  },
  {
    ignores: [
      'node_modules/**',
      'frontend/dist/**',
      'frontend/node_modules/**',
      'backend/temp/**',
      '.config.enc',
      '.tokens.enc'
    ]
  }
];
