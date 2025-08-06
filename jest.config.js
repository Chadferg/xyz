export default {
  testEnvironment: 'node',
  testMatch: [
    '**/test/**/*.js'
  ],
  setupFilesAfterEnv: ['<rootDir>/test/setup.js'],
  verbose: true,
  transform: {}
};
