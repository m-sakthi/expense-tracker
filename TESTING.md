# Testing Instructions

This project includes unit tests for all React components using Jest and React Testing Library.

## Running Tests

To run all tests:

```bash
npm test
```

## Test Structure

Tests are organized by component in the `test/` directory:

- `add-transactions.test.tsx` - Tests for AddTransaction component
- `auth.test.tsx` - Tests for AuthPage component
- `create-category.test.tsx` - Tests for CreateCategory component
- `dashboard.test.tsx` - Tests for Dashboard component
- `logout.test.tsx` - Tests for LogoutButton component
- `preferences.test.tsx` - Tests for Preferences component

## Test Coverage

Each test file includes:

- Component rendering verification
- Form state management tests
- User interaction simulation
- API call mocking and verification
- Error handling tests

## Mocking Dependencies

All external dependencies (like Supabase) are mocked to ensure tests run in isolation:

- Supabase authentication and database operations are mocked
- React Router navigation is mocked
- Theme context is mocked

## Test Types

- **Rendering Tests**: Verify components render correctly with expected elements
- **State Management Tests**: Test form state updates and handling
- **Interaction Tests**: Simulate user interactions and verify component behavior
- **API Integration Tests**: Test data fetching and submission with mocked API calls
- **Error Handling Tests**: Verify proper error messages and handling

## Running Specific Tests

To run a specific test file:

```bash
npx jest test/add-transactions.test.tsx
```

To run tests in watch mode:

```bash
npx jest --watch
```