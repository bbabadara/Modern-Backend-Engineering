export default {
  ci: {
    collect: {
      staticDistDir: "./dist",
      url: [
        "http://localhost:3000/",
        "http://localhost:3000/health",
        "http://localhost:3000/api/v1/docs",
      ],
      settings: {
        preset: "desktop",
        throttlingMethod: "simulate",
        onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
      },
      numberOfRuns: 3,
    },
    assert: {
      assertions: {
        "categories:performance": ["warn", { minScore: 0.8 }],
        "categories:accessibility": ["error", { minScore: 0.9 }],
        "categories:best-practices": ["error", { minScore: 0.9 }],
        "categories:seo": ["warn", { minScore: 0.9 }],
        "offscreen-images": "off",
        "unused-javascript": "warn",
        "unused-css-rules": "off",
      },
    },
    upload: {
      target: "temporary-public-storage",
    },
    server: {
      port: 9001,
    },
  },
}
