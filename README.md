# Expense Tracker

A modern, sleek, and user-friendly personal finance management application built with React and TypeScript.

## Features

- **Dashboard**: Get a comprehensive overview of your income, expenses, and budget at a glance.
- **Add Transactions**: Easily add new income or expense transactions with proper categorization.
- **Authentication**: Secure login and signup system powered by Supabase.
- **Responsive Design**: Beautiful, mobile-first interface that works on any device.

## Tech Stack

- **React 19**: Modern UI library for building user interfaces.
- **TypeScript**: Static type checking for robust, maintainable code.
- **Vite**: Blazing fast build tool and development server.
- **Supabase**: Backend-as-a-service providing database, authentication, and more.
- **Material UI (MUI)**: Comprehensive library for beautiful, customizable UI components.

## Getting Started

### Prerequisites

- **Node.js**: >= 18.x
- **Yarn**: >= 1.22.x
- **Supabase Account**: Set up a free account to get your API keys.

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd expense-tracker
   ```

2. **Install dependencies**
   ```bash
   yarn
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory with the following variables:
   ```env
   VITE_SUPABASE_URL=your-supabase-url
   VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```

4. **Run the development server**
   ```bash
   yarn dev
   ```
   The app will be available at `http://localhost:5173`.

## Testing

Run the test suite using Jest:

```bash
yarn test
```

Generate a coverage report:

```bash
yarn test:coverage
```

## Project Structure

- `src/`: Contains the main application source code.
  - `components/`: React components used throughout the app.
  - `routes/`: Route definitions and protected route logic.
  - `lib/`: Utility functions and Supabase client.
  - `theme/`: Custom MUI theme configuration.
  - `types/`: TypeScript type definitions.
- `test/`: Unit and integration tests.
- `vite.config.ts`: Vite build and development configuration.

## Deployment

This project is configured for easy deployment to Netlify.

1. Push your code to GitHub (or your preferred Git provider).
2. Import the repository into Netlify.
3. Netlify will automatically detect the build settings:
   - **Build command**: `yarn build`
   - **Publish directory**: `dist`
   - **Build script**: `vite build`

##License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
