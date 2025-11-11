// ABOUTME: Vitest configuration for React component testing with jsdom environment
// ABOUTME: Configures testing-library and coverage for frontend components

import { defineConfig } from 'vitest/config';
import path from 'path';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    // Use jsdom environment for React component tests
    environment: 'jsdom',

    // Enable global test APIs (describe, it, expect) without imports
    globals: true,

    // Setup files for testing-library
    setupFiles: ['./vitest.setup.components.ts'],

    // Run tests in parallel for better performance
    pool: 'threads',
    poolOptions: {
      threads: {
        singleThread: false,
      },
    },

    // Test file patterns for components
    include: [
      'components/**/__tests__/**/*.test.{ts,tsx}',
      'components/**/*.test.{ts,tsx}',
      'app/**/__tests__/**/*.test.{ts,tsx}',
      'app/**/*.test.{ts,tsx}',
    ],
    exclude: ['node_modules', 'dist', '.next', 'coverage', 'src/domain/**'],

    // Clear mocks automatically between tests
    clearMocks: true,
    resetMocks: true,
    restoreMocks: true,

    // Test timeout
    testTimeout: 5000,

    // Coverage configuration
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],

      // Include component files
      include: [
        'components/**/*.{ts,tsx}',
        'app/features/**/*.{ts,tsx}',
      ],

      // Exclude test files and UI primitives
      exclude: [
        '**/__tests__/**',
        '**/*.test.{ts,tsx}',
        '**/*.spec.{ts,tsx}',
        '**/index.ts',
        'components/ui/**', // shadcn components (third-party)
      ],

      // Enforce coverage thresholds
      thresholds: {
        statements: 80,
        branches: 80,
        functions: 80,
        lines: 80,
      },

      // Report uncovered lines
      all: true,
      reportOnFailure: true,
    },
  },

  // Path resolution matching tsconfig.json
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
      '@/components': path.resolve(__dirname, './components'),
      '@/lib': path.resolve(__dirname, './lib'),
      '@/hooks': path.resolve(__dirname, './hooks'),
      '@/domain': path.resolve(__dirname, './src/domain'),
      '@/application': path.resolve(__dirname, './src/application'),
      '@/infrastructure': path.resolve(__dirname, './src/infrastructure'),
      '@/presentation': path.resolve(__dirname, './src/presentation'),
    },
  },
});
