# Contributing to Modern Backend Engineering

## Code of Conduct

This project adheres to the Contributor Covenant code of conduct. By participating, you are expected to uphold this code.

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported in Issues.
2. Create a new issue with a clear title and description.
3. Include steps to reproduce, expected behavior, and actual behavior.
4. Add environment details (OS, Node version, etc.).

### Suggesting Features

1. Open a feature request issue describing the proposed change.
2. Explain why the feature is useful and how it should work.
3. Wait for maintainer feedback before starting implementation.

### Pull Requests

1. Fork the repository and create a branch from `main`.
2. Follow the commit message convention (see below).
3. Write tests for any new functionality.
4. Ensure all existing tests pass.
5. Update documentation as needed.
6. Keep PRs focused — one feature/fix per PR.

## Development Setup

```bash
# Clone the repository
git clone https://github.com/bbabadara/modern-backend-engineering.git
cd modern-backend-engineering

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start development services
docker compose up -d postgres redis

# Run database migrations
npm run db:migrate

# Start development server
npm run dev
```

## Commit Message Convention

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

| Type       | Usage                           |
|------------|---------------------------------|
| `feat`     | New feature                     |
| `fix`      | Bug fix                         |
| `docs`     | Documentation changes           |
| `style`    | Code style (formatting, etc.)   |
| `refactor` | Code refactoring                |
| `perf`     | Performance improvements        |
| `test`     | Adding or fixing tests          |
| `build`    | Build system or dependencies    |
| `ci`       | CI configuration changes        |
| `chore`    | Other changes                   |
| `revert`   | Revert a previous commit        |
| `security` | Security improvements           |
| `deps`     | Dependency updates              |

### Examples

```
feat(auth): add refresh token rotation
fix(cache): resolve race condition in cache invalidation
docs(api): update endpoint documentation
test(users): add unit tests for user service
```

## Code Style

- We use ESLint with TypeScript strict mode.
- Code is formatted with Prettier.
- Run `npm run lint` and `npm run format` before committing.
- Use TypeScript strictly — avoid `any` unless absolutely necessary.
- Write JSDoc comments for public APIs.
- Use dependency injection for testability.
- Keep functions small and focused (single responsibility).
- Use async/await over raw promises.

## Testing

- Unit tests: `npm run test`
- Integration tests: `npm run test:integration`
- End-to-end tests: `npm run test:e2e`
- All new features must include tests.
- Maintain minimum 80% code coverage.

## Project Structure

```
src/
  config/        # Application configuration
  controllers/   # Route handlers
  middleware/    # Express/Koa middleware
  models/        # Database models
  routes/        # Route definitions
  services/      # Business logic
  utils/         # Utility functions
  validators/    # Input validation schemas
  interfaces/    # TypeScript interfaces
  test/          # Test setup and utilities
e2e/             # End-to-end tests
scripts/         # Database and utility scripts
```

## Review Process

1. Maintainers will review your PR within 48 hours.
2. Automated CI checks must pass.
3. At least one maintainer approval is required.
4. Squash merge is used to keep history clean.

## Questions?

Open a discussion in GitHub Discussions or reach out to maintainers.
