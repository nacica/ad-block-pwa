// メインアプリロジック
// ブックマークレット生成・UI制御・設定管理

(function() {
  'use strict';

  var settings;
  var currentBookmarklet = '';

  // 初期化
  function init() {
    settings = loadSettings();
    renderUI();
    bindEvents();
    registerServiceWorker();
  }

  // Service Worker登録
  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(function(err) {
        // Service Worker登録失敗時は静かに無視（機能に影響なし）
      });
    }
  }

  // UI状態を復元・描画
  function renderUI() {
    // トグルの状態を復元
    var adsToggle = document.getElementById('toggle-ads');
    var shortsToggle = document.getElementById('toggle-shorts');
    if (adsToggle) adsToggle.checked = settings.blockAds;
    if (shortsToggle) shortsToggle.checked = settings.blockShorts;

    // サイト選択の状態を復元
    var siteButtons = document.querySelectorAll('.site-btn');
    siteButtons.forEach(function(btn) {
      btn.classList.toggle('active', btn.dataset.site === settings.selectedSite);
    });

    // カスタムセレクタ一覧を描画
    renderCustomSelectors();

    // ブックマークレットを自動生成
    updateBookmarklet();
  }

  // イベントバインド
  function bindEvents() {
    // 広告ブロックトグル
    document.getElementById('toggle-ads').addEventListener('change', function() {
      settings.blockAds = this.checked;
      saveSettings(settings);
      updateBookmarklet();
    });

    // ショート動画ブロックトグル
    document.getElementById('toggle-shorts').addEventListener('change', function() {
      settings.blockShorts = this.checked;
      saveSettings(settings);
      updateBookmarklet();
    });

    // サイト選択ボタン
    document.querySelectorAll('.site-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        document.querySelectorAll('.site-btn').forEach(function(b) {
          b.classList.remove('active');
        });
        this.classList.add('active');
        settings.selectedSite = this.dataset.site;
        saveSettings(settings);
        updateBookmarklet();
      });
    });

    // ブックマークレット生成ボタン
    document.getElementById('btn-generate').addEventListener('click', function() {
      updateBookmarklet();
      showOutput();
    });

    // コピーボタン
    document.getElementById('btn-copy').addEventListener('click', function() {
      copyBookmarklet();
    });

    // カスタムセレクタ追加
    document.getElementById('btn-add-selector').addEventListener('click', function() {
      addNewCustomSelector();
    });

    // カスタムセレクタ入力でEnterキー対応
    document.getElementById('input-custom-selector').addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        addNewCustomSelector();
      }
    });

    // カスタムルール展開トグル
    document.getElementById('custom-rules-header').addEventListener('click', function() {
      var section = document.getElementById('custom-rules-content');
      var arrow = this.querySelector('.arrow');
      section.classList.toggle('open');
      arrow.classList.toggle('open');
    });
  }

  // ブックマークレット生成
  function generateBookmarklet(options) {
    var selectors = [];

    if (options.blockAds) {
      selectors = selectors.concat(getAdSelectorsForSite(options.site));
    }
    if (options.blockShorts) {
      selectors = selectors.concat(getShortsSelectorsForSite(options.site));
    }
    if (options.customSelectors && options.customSelectors.length > 0) {
      selectors = selectors.concat(options.customSelectors);
    }

    if (selectors.length === 0) {
      return '';
    }

    // CSSルール生成
    var css = selectors
      .map(function(s) { return s + '{display:none!important;visibility:hidden!important}'; })
      .join('');

    // セレクタ文字列（MutationObserver用）
    var selectorStr = selectors.join(',');

    // ブックマークレットコード生成
    // シングルクォートをエスケープ
    var escapedCss = css.replace(/'/g, "\\'");
    var escapedSelectors = selectorStr.replace(/'/g, "\\'");

    var code = "javascript:void((function(){" +
      "var s=document.createElement('style');" +
      "s.id='cleanbrowse-style';" +
      "s.textContent='" + escapedCss + "';" +
      "document.head.appendChild(s);" +
      "var count=0;" +
      "document.querySelectorAll('" + escapedSelectors + "').forEach(function(e){e.style.display='none';count++});" +
      "var o=new MutationObserver(function(mutations){" +
        "mutations.forEach(function(m){" +
          "m.addedNodes.forEach(function(n){" +
            "if(n.nodeType===1){" +
              "if(n.matches&&n.matches('" + escapedSelectors + "')){n.style.display='none';count++}" +
              "if(n.querySelectorAll){n.querySelectorAll('" + escapedSelectors + "').forEach(function(e){e.style.display='none';count++})}" +
            "}" +
          "})" +
        "})" +
      "});" +
      "o.observe(document.body,{childList:true,subtree:true});" +
      "var d=document.createElement('div');" +
      "d.style.cssText='position:fixed;top:20px;right:20px;background:#00d4aa;color:#1a1a2e;padding:12px 20px;border-radius:12px;font-size:14px;font-family:system-ui;z-index:999999;box-shadow:0 4px 12px rgba(0,0,0,0.3)';" +
      "d.textContent='CleanBrowse: '+count+'個の要素をブロック';" +
      "document.body.appendChild(d);" +
      "setTimeout(function(){d.style.transition='opacity 0.5s';d.style.opacity='0';setTimeout(function(){d.remove()},500)},3000);" +
    "})())";

    return code;
  }

  // ブックマークレットを更新
  function updateBookmarklet() {
    currentBookmarklet = generateBookmarklet({
      blockAds: settings.blockAds,
      blockShorts: settings.blockShorts,
      site: settings.selectedSite,
      customSelectors: settings.customSelectors
    });
  }

  // 出力エリアを表示
  function showOutput() {
    var outputSection = document.getElementById('output-section');
    var outputCode = document.getElementById('output-code');
    var statusMsg = document.getElementById('status-message');

    if (!currentBookmarklet) {
      statusMsg.textContent = 'フィルタを1つ以上有効にしてください';
      statusMsg.className = 'status-message error';
      statusMsg.style.display = 'block';
      setTimeout(function() { statusMsg.style.display = 'none'; }, 3000);
      return;
    }

    outputCode.textContent = currentBookmarklet;
    outputSection.classList.add('open');

    // スクロールして表示
    outputSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // クリップボードにコピー
  function copyBookmarklet() {
    var statusMsg = document.getElementById('status-message');

    if (!currentBookmarklet) {
      statusMsg.textContent = '先にブックマークレットを生成してください';
      statusMsg.className = 'status-message error';
      statusMsg.style.display = 'block';
      setTimeout(function() { statusMsg.style.display = 'none'; }, 3000);
      return;
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(currentBookmarklet).then(function() {
        showCopySuccess();
      }).catch(function() {
        fallbackCopy();
      });
    } else {
      fallbackCopy();
    }
  }

  // フォールバックコピー（古いブラウザ対応）
  function fallbackCopy() {
    var textarea = document.createElement('textarea');
    textarea.value = currentBookmarklet;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      showCopySuccess();
    } catch (e) {
      var statusMsg = document.getElementById('status-message');
      statusMsg.textContent = 'コピーに失敗しました。手動でコピーしてください。';
      statusMsg.className = 'status-message error';
      statusMsg.style.display = 'block';
      setTimeout(function() { statusMsg.style.display = 'none'; }, 3000);
    }
    document.body.removeChild(textarea);
  }

  // コピー成功表示
  function showCopySuccess() {
    var statusMsg = document.getElementById('status-message');
    statusMsg.textContent = 'コピーしました！';
    statusMsg.className = 'status-message success';
    statusMsg.style.display = 'block';
    setTimeout(function() { statusMsg.style.display = 'none'; }, 2000);

    // ボタンのテキストを一時変更
    var btn = document.getElementById('btn-copy');
    var originalText = btn.textContent;
    btn.textContent = 'コピー完了！';
    btn.classList.add('copied');
    setTimeout(function() {
      btn.textContent = originalText;
      btn.classList.remove('copied');
    }, 2000);
  }

  // カスタムセレクタを追加
  function addNewCustomSelector() {
    var input = document.getElementById('input-custom-selector');
    var selector = input.value.trim();

    if (!selector) return;

    // CSSセレクタとして有効か簡易チェック
    try {
      document.querySelector(selector);
    } catch (e) {
      var statusMsg = document.getElementById('status-message');
      statusMsg.textContent = '無効なCSSセレクタです';
      statusMsg.className = 'status-message error';
      statusMsg.style.display = 'block';
      setTimeout(function() { statusMsg.style.display = 'none'; }, 3000);
      return;
    }

    settings = addCustomSelector(selector);
    input.value = '';
    renderCustomSelectors();
    updateBookmarklet();
  }

  // カスタムセレクタ一覧を描画
  function renderCustomSelectors() {
    var list = document.getElementById('custom-selectors-list');
    list.innerHTML = '';

    if (settings.customSelectors.length === 0) {
      list.innerHTML = '<p class="empty-message">カスタムルールはありません</p>';
      return;
    }

    settings.customSelectors.forEach(function(selector, index) {
      var item = document.createElement('div');
      item.className = 'custom-selector-item';

      var text = document.createElement('code');
      text.textContent = selector;

      var deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn-delete-selector';
      deleteBtn.textContent = '×';
      deleteBtn.setAttribute('aria-label', '削除');
      deleteBtn.addEventListener('click', function() {
        settings = removeCustomSelector(index);
        renderCustomSelectors();
        updateBookmarklet();
      });

      item.appendChild(text);
      item.appendChild(deleteBtn);
      list.appendChild(item);
    });
  }

  // DOMContentLoaded で初期化
  document.addEventListener('DOMContentLoaded', init);
})();
