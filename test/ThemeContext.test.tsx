import { render, screen, fireEvent } from '@testing-library/react';
import { CustomThemeProvider, useThemeContext } from '../src/ThemeContext';

const TestComponent = () => {
  const { mode, toggleTheme } = useThemeContext();
  return (
    <div>
      <span data-testid="mode-display">{mode}</span>
      <button onClick={toggleTheme}>Toggle Theme</button>
    </div>
  );
};

describe('ThemeContext', () => {
  test('provides default light mode and allows toggling to dark mode', () => {
    render(
      <CustomThemeProvider>
        <TestComponent />
      </CustomThemeProvider>
    );

    expect(screen.getByTestId('mode-display')).toHaveTextContent('light');

    fireEvent.click(screen.getByRole('button', { name: 'Toggle Theme' }));

    expect(screen.getByTestId('mode-display')).toHaveTextContent('dark');

    fireEvent.click(screen.getByRole('button', { name: 'Toggle Theme' }));

    expect(screen.getByTestId('mode-display')).toHaveTextContent('light');
  });
});
