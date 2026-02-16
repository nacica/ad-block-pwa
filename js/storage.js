// localStorage管理ユーティリティ
// 設定の保存・読み込み・初期化を行う

var STORAGE_KEY = 'cleanbrowse_settings';

// デフォルト設定
var DEFAULT_SETTINGS = {
  blockAds: true,
  blockShorts: true,
  selectedSite: 'youtube',
  customSelectors: []
};

// 設定を読み込む
function loadSettings() {
  try {
    var data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      var parsed = JSON.parse(data);
      // デフォルト値とマージ（保存データに欠損があっても安全）
      return {
        blockAds: parsed.blockAds !== undefined ? parsed.blockAds : DEFAULT_SETTINGS.blockAds,
        blockShorts: parsed.blockShorts !== undefined ? parsed.blockShorts : DEFAULT_SETTINGS.blockShorts,
        selectedSite: parsed.selectedSite || DEFAULT_SETTINGS.selectedSite,
        customSelectors: parsed.customSelectors || DEFAULT_SETTINGS.customSelectors
      };
    }
  } catch (e) {
    // localStorageアクセスエラー時はデフォルトを返す
  }
  return Object.assign({}, DEFAULT_SETTINGS);
}

// 設定を保存
function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    return true;
  } catch (e) {
    return false;
  }
}

// カスタムセレクタを追加
function addCustomSelector(selector) {
  var settings = loadSettings();
  if (selector && settings.customSelectors.indexOf(selector) === -1) {
    settings.customSelectors.push(selector);
    saveSettings(settings);
  }
  return settings;
}

// カスタムセレクタを削除
function removeCustomSelector(index) {
  var settings = loadSettings();
  if (index >= 0 && index < settings.customSelectors.length) {
    settings.customSelectors.splice(index, 1);
    saveSettings(settings);
  }
  return settings;
}

// 設定をリセット
function resetSettings() {
  var defaults = Object.assign({}, DEFAULT_SETTINGS);
  saveSettings(defaults);
  return defaults;
}
