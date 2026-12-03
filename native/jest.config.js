/** @type {import('jest').Config} */
module.exports = {
  preset: "@react-native/jest-preset",
  roots: ["<rootDir>/__tests__"],
  clearMocks: true,
  // docs/examples.tsx imports the package by name
  moduleNameMapper: { "^@stylhero/native$": "<rootDir>/src/index.ts" },
};
