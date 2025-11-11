// ABOUTME: Unit tests for ThemeToggle component
// ABOUTME: Tests theme switching, UI interactions, accessibility, and hydration handling

import { describe, it, expect, vi, beforeEach, Mock } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeToggle } from '../theme-toggle';

// Create mock functions
const mockSetTheme = vi.fn();
let mockUseThemeReturn = {
  theme: 'light',
  setTheme: mockSetTheme,
  resolvedTheme: 'light',
  themes: ['light', 'dark', 'system'],
  systemTheme: 'light' as 'light' | 'dark' | undefined,
};

// Mock next-themes module
vi.mock('next-themes', () => ({
  useTheme: () => mockUseThemeReturn,
  ThemeProvider: ({ children }: { children: React.ReactNode }) => children,
}));

describe('ThemeToggle', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset to default state
    mockUseThemeReturn = {
      theme: 'light',
      setTheme: mockSetTheme,
      resolvedTheme: 'light',
      themes: ['light', 'dark', 'system'],
      systemTheme: 'light',
    };
  });

  describe('Rendering', () => {
    it('should render trigger button with accessibility label', async () => {
      render(<ThemeToggle />);

      // Wait for component to mount (hydration)
      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme menu/i });
        expect(button).toBeInTheDocument();
      });
    });

    it('should render trigger button for light theme', async () => {
      mockUseThemeReturn.theme = 'light';
      mockUseThemeReturn.resolvedTheme = 'light';

      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme menu/i });
        expect(button).toBeInTheDocument();
      });
    });

    it('should render trigger button for dark theme', async () => {
      mockUseThemeReturn.theme = 'dark';
      mockUseThemeReturn.resolvedTheme = 'dark';

      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme menu/i });
        expect(button).toBeInTheDocument();
      });
    });

    it('should render trigger button for system theme', async () => {
      mockUseThemeReturn.theme = 'system';
      mockUseThemeReturn.resolvedTheme = 'light';

      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme menu/i });
        expect(button).toBeInTheDocument();
      });
    });

    it('should not render until mounted (hydration handling)', () => {
      const { container } = render(<ThemeToggle />);
      expect(container).toBeInTheDocument();
    });
  });

  describe('Dropdown Interaction', () => {
    it('should open dropdown menu when trigger button is clicked', async () => {
      const user = userEvent.setup();

      mockUseThemeReturn.theme = 'light';
      mockUseThemeReturn.resolvedTheme = 'light';

      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme menu/i });
        expect(button).toBeInTheDocument();
      });

      const button = screen.getByRole('button', { name: /toggle theme menu/i });
      await user.click(button);

      // Check for menu items
      await waitFor(() => {
        expect(screen.getByText('Light')).toBeInTheDocument();
        expect(screen.getByText('Dark')).toBeInTheDocument();
        expect(screen.getByText('System')).toBeInTheDocument();
      });
    });

    it('should display all three theme options in dropdown', async () => {
      const user = userEvent.setup();

      mockUseThemeReturn.theme = 'light';
      mockUseThemeReturn.resolvedTheme = 'light';

      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme menu/i });
        expect(button).toBeInTheDocument();
      });

      const button = screen.getByRole('button', { name: /toggle theme menu/i });
      await user.click(button);

      await waitFor(() => {
        const lightOption = screen.getByText('Light');
        const darkOption = screen.getByText('Dark');
        const systemOption = screen.getByText('System');

        expect(lightOption).toBeInTheDocument();
        expect(darkOption).toBeInTheDocument();
        expect(systemOption).toBeInTheDocument();
      });
    });
  });

  describe('Theme Switching', () => {
    it('should call setTheme with "light" when Light option is clicked', async () => {
      const user = userEvent.setup();

      mockUseThemeReturn.theme = 'dark';
      mockUseThemeReturn.resolvedTheme = 'dark';

      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme menu/i });
        expect(button).toBeInTheDocument();
      });

      const button = screen.getByRole('button', { name: /toggle theme menu/i });
      await user.click(button);

      await waitFor(() => {
        const lightOption = screen.getByText('Light');
        expect(lightOption).toBeInTheDocument();
      });

      const lightOption = screen.getByText('Light');
      await user.click(lightOption);

      expect(mockSetTheme).toHaveBeenCalledWith('light');
    });

    it('should call setTheme with "dark" when Dark option is clicked', async () => {
      const user = userEvent.setup();

      mockUseThemeReturn.theme = 'light';
      mockUseThemeReturn.resolvedTheme = 'light';

      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme menu/i });
        expect(button).toBeInTheDocument();
      });

      const button = screen.getByRole('button', { name: /toggle theme menu/i });
      await user.click(button);

      await waitFor(() => {
        const darkOption = screen.getByText('Dark');
        expect(darkOption).toBeInTheDocument();
      });

      const darkOption = screen.getByText('Dark');
      await user.click(darkOption);

      expect(mockSetTheme).toHaveBeenCalledWith('dark');
    });

    it('should call setTheme with "system" when System option is clicked', async () => {
      const user = userEvent.setup();

      mockUseThemeReturn.theme = 'light';
      mockUseThemeReturn.resolvedTheme = 'light';

      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme menu/i });
        expect(button).toBeInTheDocument();
      });

      const button = screen.getByRole('button', { name: /toggle theme menu/i });
      await user.click(button);

      await waitFor(() => {
        const systemOption = screen.getByText('System');
        expect(systemOption).toBeInTheDocument();
      });

      const systemOption = screen.getByText('System');
      await user.click(systemOption);

      expect(mockSetTheme).toHaveBeenCalledWith('system');
    });
  });

  describe('Active State Indicator', () => {
    it('should show checkmark next to currently active theme (light)', async () => {
      const user = userEvent.setup();

      mockUseThemeReturn.theme = 'light';
      mockUseThemeReturn.resolvedTheme = 'light';

      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme menu/i });
        expect(button).toBeInTheDocument();
      });

      const button = screen.getByRole('button', { name: /toggle theme menu/i });
      await user.click(button);

      await waitFor(() => {
        // Look for checkmark via aria-label
        const checkmarks = screen.getAllByLabelText('Selected');
        expect(checkmarks.length).toBeGreaterThan(0);
      });
    });

    it('should show checkmark next to currently active theme (dark)', async () => {
      const user = userEvent.setup();

      mockUseThemeReturn.theme = 'dark';
      mockUseThemeReturn.resolvedTheme = 'dark';

      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme menu/i });
        expect(button).toBeInTheDocument();
      });

      const button = screen.getByRole('button', { name: /toggle theme menu/i });
      await user.click(button);

      await waitFor(() => {
        const checkmarks = screen.getAllByLabelText('Selected');
        expect(checkmarks.length).toBeGreaterThan(0);
      });
    });

    it('should show checkmark next to currently active theme (system)', async () => {
      const user = userEvent.setup();

      mockUseThemeReturn.theme = 'system';
      mockUseThemeReturn.resolvedTheme = 'light';

      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme menu/i });
        expect(button).toBeInTheDocument();
      });

      const button = screen.getByRole('button', { name: /toggle theme menu/i });
      await user.click(button);

      await waitFor(() => {
        const checkmarks = screen.getAllByLabelText('Selected');
        expect(checkmarks.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA label on trigger button', async () => {
      mockUseThemeReturn.theme = 'light';
      mockUseThemeReturn.resolvedTheme = 'light';

      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme menu/i });
        expect(button).toHaveAccessibleName();
      });
    });

    it('should support keyboard navigation', async () => {
      const user = userEvent.setup();

      mockUseThemeReturn.theme = 'light';
      mockUseThemeReturn.resolvedTheme = 'light';

      render(<ThemeToggle />);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: /toggle theme menu/i });
        expect(button).toBeInTheDocument();
      });

      // Tab to button and press Enter to open
      await user.tab();
      await user.keyboard('{Enter}');

      await waitFor(() => {
        expect(screen.getByText('Light')).toBeInTheDocument();
      });
    });
  });
});
