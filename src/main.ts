import './styles/main.scss';

import { domElement } from './dom/dom-elements';
import { gameState, resetGameProgress, resetGameState } from './game/game-state';
import { loadScreen } from './ui/screen-loader';
import type * as SelectionNamespace from './ui/selection';
import type * as ScreensNamespace from './ui/screens';
import type * as BoardNamespace from './game/board';
import type * as GameHeaderNamespace from './ui/game-header';
import type * as ThemeNamespace from './ui/theme';
import type * as TimersNamespace from './game/timers';

type SelectionModule = typeof SelectionNamespace;
type ScreensModule = typeof ScreensNamespace;
type BoardModule = typeof BoardNamespace;
type GameHeaderModule = typeof GameHeaderNamespace;
type ThemeModule = typeof ThemeNamespace;
type TimersModule = typeof TimersNamespace;
type GameModules = Awaited<ReturnType<typeof loadGameModules>>;

let selectionModule: SelectionModule | null = null;
let screensModule: ScreensModule | null = null;
let boardModule: BoardModule | null = null;
let gameHeaderModule: GameHeaderModule | null = null;
let themeModule: ThemeModule | null = null;
let timersModule: TimersModule | null = null;

let settingsInitialized = false;
let gameInitialized = false;
let winnerCallbackRegistered = false;

/**
 * Loads the settings-screen UI module on demand.
 *
 * @returns The lazily loaded {@link SelectionModule}.
 */
async function getSelectionModule(): Promise<SelectionModule> {
  selectionModule ??= await import('./ui/selection');
  return selectionModule;
}

/**
 * Loads the end-screen UI module on demand.
 *
 * @returns The lazily loaded {@link ScreensModule}.
 */
async function getScreensModule(): Promise<ScreensModule> {
  screensModule ??= await import('./ui/screens');
  return screensModule;
}

/**
 * Loads the game-board rendering module on demand.
 *
 * @returns The lazily loaded {@link BoardModule}.
 */
async function getBoardModule(): Promise<BoardModule> {
  boardModule ??= await import('./game/board');
  return boardModule;
}

/**
 * Loads the game-header UI module on demand.
 *
 * @returns The lazily loaded {@link GameHeaderModule}.
 */
async function getGameHeaderModule(): Promise<GameHeaderModule> {
  gameHeaderModule ??= await import('./ui/game-header');
  return gameHeaderModule;
}

/**
 * Loads the theme-color UI module on demand.
 *
 * @returns The lazily loaded {@link ThemeModule}.
 */
async function getThemeModule(): Promise<ThemeModule> {
  themeModule ??= await import('./ui/theme');
  return themeModule;
}

/**
 * Loads the game-timer module on demand.
 *
 * @returns The lazily loaded {@link TimersModule}.
 */
async function getTimersModule(): Promise<TimersModule> {
  timersModule ??= await import('./game/timers');
  return timersModule;
}

/** Clears end-screen timers if the timers module has already been loaded. */
function clearEndScreenTimersIfLoaded(): void {
  timersModule?.clearEndScreenTimers();
}

/** Resets end-screen state if the screens module has already been loaded. */
function resetEndScreensIfLoaded(): void {
  screensModule?.resetEndScreens();
}

/**
 * Toggles screen visibility, loading the screens module only if needed.
 *
 * @param screenToShow - Screen element that should become visible.
 * @param screenToHide - Screen element that should become hidden.
 */
async function showScreenLazy(screenToShow: HTMLElement | null, screenToHide: HTMLElement | null): Promise<void> {
  const { showScreen } = await getScreensModule();
  showScreen(screenToShow, screenToHide);
}

/** Binds the game screen listeners (exit button and quit dialog). */
function bindGameListeners(): void {
  domElement('exitGameButton')?.addEventListener('click', openQuitGameDialog);
  domElement('backToGameButton')?.addEventListener('click', closeQuitGameDialog);
  domElement('confirmQuitGameButton')?.addEventListener('click', (): void => {
    void exitGame();
  });
  domElement('quitGameDialog')?.addEventListener('click', handleQuitDialogBackdropClick);
}

/** Lazy-loads the game screen and binds its listeners on first use. */
async function ensureGameScreenReady(): Promise<void> {
  await loadScreen('game');
  if (gameInitialized) {
    return;
  }
  bindGameListeners();
  gameInitialized = true;
}

/** Starts a new game with the currently selected settings. */
async function startGame(): Promise<void> {
  const { getSelectedGameSettings } = await getSelectionModule();
  const settings = getSelectedGameSettings();
  if (!settings) {
    return;
  }

  await ensureGameScreenReady();
  await initializeGame(settings);
}

/**
 * Registers the winner callback once after all modules are loaded.
 *
 * @param screensMod - The screens module used to register the winner callback.
 */
function ensureWinnerCallbackRegistered(screensMod: ScreensModule): void {
  if (winnerCallbackRegistered) {
    return;
  }
  screensMod.registerWinnerInitCallback(bindWinnerListeners);
  winnerCallbackRegistered = true;
}

/**
 * Loads all modules required to run a game session.
 *
 * @returns A tuple of the five modules needed by {@link initializeGame}.
 */
async function loadGameModules(): Promise<[BoardModule, GameHeaderModule, ThemeModule, TimersModule, ScreensModule]> {
  return Promise.all([getBoardModule(), getGameHeaderModule(), getThemeModule(), getTimersModule(), getScreensModule()]);
}

/**
 * Clears timers and end-screen state before starting a new game session.
 *
 * @param timersMod - Module used to clear any active end-screen timers.
 * @param screensMod - Module used to reset the end-screen visibility state.
 */
function resetGameSession(timersMod: TimersModule, screensMod: ScreensModule): void {
  timersMod.clearEndScreenTimers();
  screensMod.resetEndScreens();
}

/**
 * Rebuilds the full game UI from the given settings.
 *
 * @param settings - Validated game settings for the new session.
 * @param mods     - Pre-loaded game modules from {@link loadGameModules}.
 */
function applyGameSession(settings: ReturnType<SelectionModule['getSelectedGameSettings']> & object, mods: GameModules): void {
  const [boardMod, headerMod, themeMod, timersMod, screensMod] = mods;
  resetGameSession(timersMod, screensMod);
  resetGameState(settings);
  themeMod.applyThemeColors(settings.themeId);
  boardMod.renderGameBoard(settings);
  headerMod.updateGameHeader();
  screensMod.showScreen(domElement('gameScreen'), domElement('settingsScreen'));
}

/**
 * Resets and rebuilds the full game UI from the given settings.
 *
 * @param settings - The validated game settings used to configure the new game.
 */
async function initializeGame(settings: ReturnType<SelectionModule['getSelectedGameSettings']> & object): Promise<void> {
  const mods = await loadGameModules();
  ensureWinnerCallbackRegistered(mods[4]);
  applyGameSession(settings, mods);
}

/** Opens the quit confirmation dialog and moves focus into it. */
function openQuitGameDialog(): void {
  domElement('quitGameDialog')?.classList.remove('hide');
  domElement('backToGameButton')?.focus();
}

/** Closes the quit confirmation dialog and restores focus to the exit button. */
function closeQuitGameDialog(): void {
  domElement('quitGameDialog')?.classList.add('hide');
  domElement('exitGameButton')?.focus();
}

/** Leaves the current game and returns to the settings screen. */
async function exitGame(): Promise<void> {
  clearEndScreenTimersIfLoaded();
  resetEndScreensIfLoaded();
  closeQuitGameDialog();
  await showScreenLazy(domElement('settingsScreen'), domElement('gameScreen'));
}

/** Resets the finished game and shows the settings screen again. */
async function backToStart(): Promise<void> {
  clearEndScreenTimersIfLoaded();
  resetEndScreensIfLoaded();
  gameState.currentSettings = null;
  resetGameProgress();
  await showScreenLazy(domElement('settingsScreen'), domElement('winnerScreen'));
}

/**
 * Binds change listeners to all radio inputs on the settings screen.
 */
function bindRadioListeners(): void {
  document.querySelectorAll<HTMLInputElement>('input[type="radio"]').forEach((input): void => {
    input.addEventListener('change', (): void => {
      void handleSettingsSelectionChange();
    });
  });
}

/**
 * Binds pointerenter/pointerleave listeners to the theme-options container.
 *
 * @param updateThemePreview - Callback used to update the theme preview on hover.
 */
function bindThemeHoverListeners(updateThemePreview: SelectionModule['updateThemePreview']): void {
  const themeOptions = document.querySelector('.game-themes-options');
  themeOptions?.querySelectorAll<HTMLInputElement>('input[name="game-themes"]').forEach((input): void => {
    input.parentElement?.addEventListener('pointerenter', (): void => {
      updateThemePreview(input);
    });
  });
  themeOptions?.addEventListener('pointerleave', (): void => {
    updateThemePreview();
  });
}

/** Binds the click listener to the start button. */
function bindStartButtonListener(): void {
  domElement('startButton')?.addEventListener('click', (): void => {
    void startGame();
  });
}

/** Binds the settings screen listeners (radios, theme hover, and start button). */
async function bindSettingsListeners(): Promise<void> {
  const { updateThemePreview } = await getSelectionModule();
  bindRadioListeners();
  bindThemeHoverListeners(updateThemePreview);
  bindStartButtonListener();
}

/** Lazy-loads the settings screen and binds its listeners on first use. */
async function ensureSettingsScreenReady(): Promise<void> {
  await Promise.all([loadScreen('settings'), getSelectionModule()]);
  if (settingsInitialized) {
    return;
  }
  await bindSettingsListeners();
  await initializeSettingsView();
  settingsInitialized = true;
}

/** Moves from the start screen to the settings screen. */
async function showSettingsScreen(): Promise<void> {
  gameState.currentSettings = null;
  resetGameProgress();
  await ensureSettingsScreenReady();
  await showScreenLazy(domElement('settingsScreen'), domElement('startScreen'));
}

/** Updates all settings-related UI elements after a radio selection changes. */
async function handleSettingsSelectionChange(): Promise<void> {
  const {
    updateSelectionOverview,
    updateThemeOptionSelection,
    updatePlayerOptionSelection,
    updateBoardSizeOptionSelection,
    updateThemePreview,
  } = await getSelectionModule();
  updateSelectionOverview();
  updateThemeOptionSelection();
  updatePlayerOptionSelection();
  updateBoardSizeOptionSelection();
  updateThemePreview();
}

/**
 * Closes the quit dialog when the dialog backdrop is clicked.
 *
 * @param event - Mouse event dispatched by the dialog overlay.
 */
function handleQuitDialogBackdropClick(event: MouseEvent): void {
  if (event.target === domElement('quitGameDialog')) {
    closeQuitGameDialog();
  }
}

/**
 * Closes the quit dialog when Escape is pressed while the dialog is visible.
 *
 * @param event - Keyboard event dispatched on the document.
 */
function handleEscapeKey(event: KeyboardEvent): void {
  const dialog = domElement('quitGameDialog');
  if (event.key === 'Escape' && dialog && !dialog.classList.contains('hide')) {
    closeQuitGameDialog();
  }
}

/** Binds the winner screen listeners after it has been loaded. */
function bindWinnerListeners(): void {
  domElement('backToStartButton')?.addEventListener('click', (): void => {
    void backToStart();
  });
}

/** Registers the global listeners that must exist from app start. */
function registerGlobalListeners(): void {
  domElement('showSettingsButton')?.addEventListener('click', (): void => {
    void showSettingsScreen();
  });
  document.addEventListener('keydown', handleEscapeKey);
}

/** Initializes the settings UI with its default form state. */
async function initializeSettingsView(): Promise<void> {
  await handleSettingsSelectionChange();
}

registerGlobalListeners();
