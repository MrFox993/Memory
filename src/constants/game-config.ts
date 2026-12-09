import type { Player, SelectionGroup, ThemeAssetConfig, ThemeColorConfig } from '../types/types';

/* Numeric game constants ---------------------------------------- */
/* Low-level helper values used by card generation, scoring and     */
/* timing. Individual constants are self-explanatory via their      */
/* identifiers and are therefore not documented separately.         */

export const CARDS_PER_PAIR = 2;
export const DISPLAY_NUMBER_OFFSET = 1;
export const FIRST_IMAGE_NUMBER = 1;
export const NEXT_CARD_ID_OFFSET = 1;

/* Timing constants (milliseconds) ------------------------------- */
/* Durations that control the end-of-game screen transitions and    */
/* the delay before non-matching cards flip back.                   */

export const RESET_TURN_DELAY_MS = 900;
export const FINISH_GAME_DELAY_MS = 500;
export const GAME_OVER_EXIT_DELAY_MS = 1200;
export const WINNER_SCREEN_DELAY_MS = 500;

/* Selection and theme configuration maps ------------------------ */

/** Radio groups that must be selected before the game can start. */
export const SELECTION_GROUPS: readonly SelectionGroup[] = [
  { name: 'game-themes', outputId: 'selectedTheme' },
  { name: 'player-selection', outputId: 'selectedPlayer' },
  { name: 'board-size-selection', outputId: 'selectedBoardSize' },
];

/** Preview image paths keyed by theme input id. */
export const THEME_PREVIEW_MAP: Record<string, string> = {
  codeVibesTheme: 'assets/code_vibes_theme_preview.svg',
  gamingTheme: 'assets/gaming_theme_preview.svg',
  DAProjectTheme: 'assets/da_projects_theme_preview.svg',
  foodsTheme: 'assets/foods_theme_preview.svg',
};

/** Card asset configuration keyed by theme input id. */
export const THEME_ASSET_MAP: Record<string, ThemeAssetConfig> = {
  codeVibesTheme: {
    directory: 'code_vibes_theme',
    filePrefix: 'code_vibes_theme',
    imageCount: 18,
    fileExtension: 'svg',
  },
  gamingTheme: {
    directory: 'games_theme',
    filePrefix: 'games_theme',
    imageCount: 18,
    fileExtension: 'svg',
  },
  DAProjectTheme: {
    directory: 'da_projects_theme',
    filePrefix: 'da_projects_theme',
    imageCount: 18,
    fileExtension: 'svg',
  },
  foodsTheme: {
    directory: 'foods_theme',
    filePrefix: 'foods_theme',
    imageCount: 18,
    fileExtension: 'svg',
  },
};

/** CSS theme color configuration keyed by theme input id. */
export const THEME_COLOR_MAP: Record<string, ThemeColorConfig> = {
  codeVibesTheme: {
    accentColor: '#4DD5BC',
    accentTextColor: '#ffffff',
    accentFillColor: '#303131',
    accentHoveredColor: '#3ABCA4',
    accentHoveredTextColor: '#ffffff',
    accentHoveredFillColor: '#66CFBCB2',
    cardBackgroundColor: '#e8f2f1',
  },
  gamingTheme: {
    accentColor: '#ED1B76',
    accentTextColor: '#ffffff',
    accentFillColor: '#294F60',
    accentHoveredColor: '#E71C4F',
    accentHoveredTextColor: '#ED1B76',
    accentHoveredFillColor: '#ffffff',
    cardBackgroundColor: '#f6f2f3',
  },
  DAProjectTheme: {
    accentColor: '#BFE5F2',
    accentTextColor: '#1E7594',
    accentFillColor: '#BFE5F2',
    accentHoveredColor: '#1E7594',
    accentHoveredTextColor: '#ffffff',
    accentHoveredFillColor: '#1E7594',
    cardBackgroundColor: '#eaf2f4',
  },
  foodsTheme: {
    accentColor: '#F3832D',
    accentTextColor: '#FFFFFF',
    accentFillColor: '#FFAB3E',
    accentHoveredColor: '#F3832D',
    accentHoveredTextColor: '#ffffff',
    accentHoveredFillColor: '#F3832D',
    cardBackgroundColor: '#f4ebe4',
  },
};

/** Board card counts keyed by board-size input id. */
export const BOARD_SIZE_MAP: Record<string, number> = {
  sizeS: 16,
  sizeM: 24,
  sizeL: 36,
};

/** Player values keyed by player-selection input id. */
export const PLAYER_MAP: Record<string, Player> = {
  bluePlayer: 'blue',
  orangePlayer: 'orange',
};
