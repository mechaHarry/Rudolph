import type { ThemeButtonProps, ThemeComponents, ThemeMenuSurfaceProps } from './contract';

export function ThemeButton({ type = 'button', ...props }: ThemeButtonProps) {
  return <button {...props} type={type} data-theme-slot="button" />;
}

export function ThemeMenuSurface(props: ThemeMenuSurfaceProps) {
  return <div {...props} data-theme-slot="menu-surface" />;
}

export const defaultThemeComponents: ThemeComponents = {
  Button: ThemeButton,
  MenuSurface: ThemeMenuSurface,
};
