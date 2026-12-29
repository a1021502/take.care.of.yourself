/*
 * Safe Space - Global application state + DOM references.
 * Kept in one place so feature modules share the same state without duplicating it.
 */

// 狀態變數（加上陣列與布林防禦，避免損毀備份卡死啟動流程）
const _rawFavs = SafeStorage.getJSON('safeSpaceFavs', []);
let favorites = Array.isArray(_rawFavs) ? _rawFavs.filter((x) => typeof x === 'string') : [];
let userNickname = SafeStorage.getText('safeSpaceName', '');
let isMusicOn = Boolean(SafeStorage.getJSON('safeSpaceMusicOn', true));
let isSfxOn = Boolean(SafeStorage.getJSON('safeSpaceSfxOn', true));
let isPetActive = Boolean(SafeStorage.getJSON('safeSpacePetActive', true));
let isDarkMode = Boolean(SafeStorage.getJSON('safeSpaceDarkMode', false));
let isCalmMode = Boolean(SafeStorage.getJSON('safeSpaceCalmMode', false));
let isSkipSplash = Boolean(SafeStorage.getJSON('safeSpaceSkipSplash', false));

let selectedMoods = new Set();
let isFavFilterActive = Boolean(SafeStorage.getJSON('safeSpaceFavFilterActive', false));
let searchKeyword = "";

// DOM Elements
const toolboxEl = document.getElementById('toolbox');
const moodGrid = document.getElementById('mood-grid-container');
const searchInput = document.getElementById('search-input');
const favFabBtn = document.getElementById('fav-fab-btn');
const petEl = document.getElementById('spirit-pet');
const greetingTitle = document.getElementById('greeting-title');
const splashScreen = document.getElementById('splash-screen');

// 設定相關 DOM
const settingsModal = document.getElementById('settings-modal');
const nicknameInput = document.getElementById('nickname-input');
const musicToggle = document.getElementById('setting-music-toggle');
const sfxToggle = document.getElementById('setting-sfx-toggle');
const petToggle = document.getElementById('setting-pet-toggle');
const darkToggle = document.getElementById('setting-dark-toggle');
const calmToggle = document.getElementById('setting-calm-toggle');
const skipSplashToggle = document.getElementById('setting-skip-splash-toggle');
