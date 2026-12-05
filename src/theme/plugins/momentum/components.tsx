import type { ThemeButtonProps, ThemeMenuSurfaceProps } from '../../contract';

// Local React presentation adapters backed by official Momentum tokens.
// These are not @momentum-design/components/react Web Component wrappers.
export function MomentumButton({ type = 'button', className = '', ...props }: ThemeButtonProps) {
  return <button {...props} type={type} className={`momentum-button ${className}`} data-theme-slot="button" />;
}

export function MomentumMenuSurface({ className = '', ...props }: ThemeMenuSurfaceProps) {
  return <div {...props} className={`momentum-menu-surface ${className}`} data-theme-slot="menu-surface" />;
}
