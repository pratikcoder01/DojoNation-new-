/**
 * Accessibility utilities for WCAG compliance
 */

export const accessibility = {
  /**
   * Generate proper ARIA labels for buttons
   */
  getButtonLabel: (action: string, target?: string): string => {
    const base = action.charAt(0).toUpperCase() + action.slice(1);
    return target ? `${base} ${target}` : base;
  },

  /**
   * Check if user prefers reduced motion
   */
  prefersReducedMotion: (): boolean => {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  },

  /**
   * Add keyboard navigation support
   */
  handleKeyboardNavigation: (
    event: React.KeyboardEvent,
    action: () => void
  ): void => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      action();
    }
  },

  /**
   * Generate proper ARIA attributes for form inputs
   */
  getInputAriaProps: (label: string, error?: string) => ({
    'aria-label': label,
    'aria-invalid': !!error,
    'aria-describedby': error ? `${label}-error` : undefined,
  }),

  /**
   * Generate proper ARIA attributes for loading states
   */
  getLoadingAriaProps: (text: string) => ({
    'aria-live': 'polite' as const,
    'aria-busy': true,
    'aria-label': text,
  }),

  /**
   * Generate proper ARIA attributes for notifications
   */
  getNotificationAriaProps: (type: 'success' | 'error' | 'info') => ({
    'aria-live': type === 'error' ? 'assertive' : 'polite',
    'role': 'status' as const,
  }),

  /**
   * Check color contrast (simplified version)
   */
  hasGoodContrast: (foreground: string, background: string): boolean => {
    // Simplified contrast check - in production, use a proper contrast library
    const getLuminance = (color: string): number => {
      const hex = color.replace('#', '');
      const r = parseInt(hex.substr(0, 2), 16);
      const g = parseInt(hex.substr(2, 2), 16);
      const b = parseInt(hex.substr(4, 2), 16);
      return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    };
    
    const fgLuminance = getLuminance(foreground);
    const bgLuminance = getLuminance(background);
    const contrast = (Math.max(fgLuminance, bgLuminance) + 0.05) / (Math.min(fgLuminance, bgLuminance) + 0.05);
    
    return contrast >= 4.5; // WCAG AA standard
  },
};

/**
 * Hook for accessibility features
 */
export const useAccessibility = () => {
  return {
    prefersReducedMotion: accessibility.prefersReducedMotion(),
    getButtonLabel: accessibility.getButtonLabel,
    handleKeyboardNavigation: accessibility.handleKeyboardNavigation,
    getInputAriaProps: accessibility.getInputAriaProps,
    getLoadingAriaProps: accessibility.getLoadingAriaProps,
    getNotificationAriaProps: accessibility.getNotificationAriaProps,
  };
};
