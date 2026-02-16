// フィルタリングルール定義
// 広告およびショート動画のCSSセレクタを管理

// 汎用広告セレクタ
var AD_SELECTORS = [
  '[class*="ad-"]',
  '[class*="ads-"]',
  '[class*="advert"]',
  '[id*="ad-"]',
  '[id*="ads-"]',
  '[id*="advert"]',
  'iframe[src*="doubleclick"]',
  'iframe[src*="googlesyndication"]',
  'iframe[src*="adservice"]',
  '[class*="sponsored"]',
  '[data-ad]',
  '[data-ads]',
  '[data-advert]',
  '.adsbygoogle',
  'ins.adsbygoogle',
  '[data-testid="promotedIndicator"]',
  '.ad-showing',
  '.ytp-ad-module',
  'ytd-promoted-sparkles-web-renderer',
  'ytd-display-ad-renderer',
  'ytd-ad-slot-renderer',
  '#player-ads',
  '.ad-banner',
  '.ad-container',
  '.ad-wrapper',
  '.advertisement',
  '.popup-ad'
];

// サイト別広告セレクタ
var SITE_AD_SELECTORS = {
  youtube: [
    '.ad-showing',
    '.ytp-ad-module',
    '.ytp-ad-overlay-container',
    '.ytp-ad-text-overlay',
    'ytd-promoted-sparkles-web-renderer',
    'ytd-display-ad-renderer',
    'ytd-ad-slot-renderer',
    'ytd-in-feed-ad-layout-renderer',
    'ytd-banner-promo-renderer',
    'ytd-statement-banner-renderer',
    'ytd-masthead-ad-renderer',
    '#player-ads',
    '#masthead-ad',
    '.ytd-merch-shelf-renderer',
    'ytd-promoted-video-renderer',
    '.ytp-ad-skip-button-container',
    '.ytp-ad-preview-container',
    'div#sparkles-container',
    '.ytd-action-companion-ad-renderer'
  ],
  twitter: [
    '[data-testid="promotedIndicator"]',
    '[data-testid="placementTracking"]',
    'div[data-testid="cellInnerDiv"]:has([data-testid="promotedIndicator"])',
    '[class*="promoted"]',
    '[data-testid="trend"]:has([class*="promoted"])'
  ],
  instagram: [
    'article:has([class*="sponsored"])',
    '[class*="sponsored"]',
    'div[class*="Ad"]',
    'span:has(> a[href*="about/ads"])'
  ],
  facebook: [
    '[data-testid="fbfeed_story"]:has(a[href*="ads"])',
    'div[data-pagelet*="FeedUnit"]:has(span:contains("Sponsored"))',
    '[class*="sponsored"]',
    'div[aria-label*="Sponsored"]'
  ],
  general: []
};

// ショート動画セレクタ（共通）
var SHORTS_SELECTORS_COMMON = [];

// サイト別ショート動画セレクタ
var SITE_SHORTS_SELECTORS = {
  youtube: [
    'ytd-reel-shelf-renderer',
    'ytd-rich-shelf-renderer[is-shorts]',
    '[is-shorts]',
    'a[href*="/shorts/"]',
    'ytd-mini-guide-entry-renderer[aria-label="Shorts"]',
    'ytd-guide-entry-renderer a[title="Shorts"]',
    'ytd-rich-section-renderer:has(ytd-reel-shelf-renderer)',
    'ytd-reel-video-renderer',
    '#endpoint[href*="shorts"]',
    'tp-yt-paper-tab:has(a[href*="shorts"])'
  ],
  twitter: [
    '[data-testid="videoPlayer"]',
    '[data-testid="videoComponent"]'
  ],
  instagram: [
    'a[href*="/reels/"]',
    '[class*="reels"]',
    'div[class*="Reel"]'
  ],
  facebook: [
    'a[href*="/reel/"]',
    '[class*="reels_"]',
    'div[data-pagelet*="Reels"]'
  ],
  general: []
};

// サイト用の広告セレクタを取得
function getAdSelectorsForSite(site) {
  var siteSelectors = SITE_AD_SELECTORS[site] || [];
  return AD_SELECTORS.concat(siteSelectors);
}

// サイト用のショート動画セレクタを取得
function getShortsSelectorsForSite(site) {
  var siteSelectors = SITE_SHORTS_SELECTORS[site] || [];
  return SHORTS_SELECTORS_COMMON.concat(siteSelectors);
}

// 全サイト名を取得
function getAvailableSites() {
  return [
    { id: 'youtube', name: 'YouTube', hasAds: true, hasShorts: true },
    { id: 'twitter', name: 'X / Twitter', hasAds: true, hasShorts: true },
    { id: 'instagram', name: 'Instagram', hasAds: true, hasShorts: true },
    { id: 'facebook', name: 'Facebook', hasAds: true, hasShorts: true },
    { id: 'general', name: '一般サイト', hasAds: true, hasShorts: false }
  ];
}
