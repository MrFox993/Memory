import { THEME_COLOR_MAP } from '../constants/game-config';
import type { ThemeColorConfig } from '../types/game';
import { domElement } from '../dom/dom-elements';

/**
 * Sets a CSS custom property on the document root.
 *
 * @param name - CSS custom property name.
 * @param value - CSS custom property value.
 */
function setGameThemeVariable(name: string, value: string): void {
  document.documentElement.style.setProperty(name, value);
}

/**
 * Applies the selected theme id to all game-related screens.
 *
 * @param themeId - Selected theme identifier.
 */
function updateThemedScreens(themeId: string): void {
  domElement('gameScreen')?.setAttribute('data-theme', themeId);
  domElement('gameOverScreen')?.setAttribute('data-theme', themeId);
  domElement('winnerScreen')?.setAttribute('data-theme', themeId);
}

/**
 * Sets all six CSS custom properties for the resolved theme colors.
 *
 * @param themeColors - Resolved color values for the selected theme.
 */
function applyThemeColorVariables(themeColors: ThemeColorConfig): void {
  setGameThemeVariable('--game-theme-accent-color', themeColors.accentColor);
  setGameThemeVariable('--game-theme-accent-text-color', themeColors.accentTextColor);
  setGameThemeVariable('--game-theme-accent-fill-color', themeColors.accentFillColor);
  setGameThemeVariable('--game-theme-accent-hovered-color', themeColors.accentHoveredColor);
  setGameThemeVariable(
    '--game-theme-accent-hovered-text-color',
    themeColors.accentHoveredTextColor
  );
  setGameThemeVariable(
    '--game-theme-accent-hovered-fill-color',
    themeColors.accentHoveredFillColor
  );
  setGameThemeVariable('--game-theme-card-background-color', themeColors.cardBackgroundColor);
}

/**
 * Applies CSS custom properties and screen metadata for the selected theme.
 *
 * @param themeId - Selected theme identifier.
 */
export function applyThemeColors(themeId: string): void {
  const themeColors = THEME_COLOR_MAP[themeId] ?? THEME_COLOR_MAP.codeVibesTheme;
  applyThemeColorVariables(themeColors);
  updateThemedScreens(themeId);
}
