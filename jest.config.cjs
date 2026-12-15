module.exports = {
  testEnvironment: '<rootDir>/test/browser-environment.cjs',
  setupFilesAfterEnv: ['<rootDir>/test/setup.cjs'],
  testMatch: ['<rootDir>/src/**/*.test.jsx'],
  transform: { '^.+\\.[cm]?jsx?$': 'babel-jest' },
  transformIgnorePatterns: [],
  collectCoverageFrom: ['src/**/*.{js,jsx}', '!src/**/*.test.jsx'],
  coverageThreshold: { global: { statements: 90, functions: 90, lines: 90 } },
  moduleNameMapper: { '\\.css$': '<rootDir>/test/style.cjs' },
}
