// メインアプリロジック
// ブックマークレット生成・UI制御・設定管理・アニメーション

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
    initScrollAnimations();
  }

  // Service Worker登録
  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(function() {});
    }
  }

  // スクロールアニメーション（Intersection Observer）
  function initScrollAnimations() {
    if (!('IntersectionObserver' in window)) return;

    var observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.style.animationPlayState = 'running';
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.card, .generate-wrapper').forEach(function(el) {
      observer.observe(el);
    });
  }

  // UI状態を復元・描画
  function renderUI() {
    var adsToggle = document.getElementById('toggle-ads');
    var shortsToggle = document.getElementById('toggle-shorts');
    if (adsToggle) adsToggle.checked = settings.blockAds;
    if (shortsToggle) shortsToggle.checked = settings.blockShorts;

    var siteButtons = document.querySelectorAll('.site-btn');
    siteButtons.forEach(function(btn) {
      btn.classList.toggle('active', btn.dataset.site === settings.selectedSite);
    });

    renderCustomSelectors();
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
        var prevActive = document.querySelector('.site-btn.active');
        if (prevActive) prevActive.classList.remove('active');
        this.classList.add('active');
        settings.selectedSite = this.dataset.site;
        saveSettings(settings);
        updateBookmarklet();

        // リップルエフェクト
        createRipple(this, event);
      });
    });

    // ブックマークレット生成ボタン
    document.getElementById('btn-generate').addEventListener('click', function(e) {
      updateBookmarklet();
      showOutput();
      createParticleBurst(e);
    });

    // コピーボタン
    document.getElementById('btn-copy').addEventListener('click', function() {
      copyBookmarklet();
    });

    // カスタムセレクタ追加
    document.getElementById('btn-add-selector').addEventListener('click', function() {
      addNewCustomSelector();
    });

    // Enterキー対応
    document.getElementById('input-custom-selector').addEventListener('keypress', function(e) {
      if (e.key === 'Enter') addNewCustomSelector();
    });

    // カスタムルール展開トグル
    document.getElementById('custom-rules-header').addEventListener('click', function() {
      var section = document.getElementById('custom-rules-content');
      var arrow = this.querySelector('.arrow');
      section.classList.toggle('open');
      arrow.classList.toggle('open');
    });
  }

  // リップルエフェクト
  function createRipple(element, e) {
    var ripple = document.createElement('span');
    var rect = element.getBoundingClientRect();
    var size = Math.max(rect.width, rect.height);
    var x = (e ? e.clientX : rect.left + rect.width / 2) - rect.left - size / 2;
    var y = (e ? e.clientY : rect.top + rect.height / 2) - rect.top - size / 2;

    ripple.style.cssText = 'position:absolute;border-radius:50%;' +
      'background:radial-gradient(circle,rgba(0,245,212,0.3),transparent 70%);' +
      'width:' + size + 'px;height:' + size + 'px;' +
      'left:' + x + 'px;top:' + y + 'px;' +
      'transform:scale(0);animation:rippleAnim 0.6s ease-out forwards;pointer-events:none;';

    element.style.position = 'relative';
    element.style.overflow = 'hidden';
    element.appendChild(ripple);

    setTimeout(function() { ripple.remove(); }, 700);
  }

  // パーティクルバースト（生成ボタン）
  function createParticleBurst(e) {
    var colors = ['#00f5d4', '#7b61ff', '#f72585', '#4cc9f0', '#fee440'];
    var container = document.createElement('div');
    container.className = 'particle-burst';
    container.style.left = e.clientX + 'px';
    container.style.top = e.clientY + 'px';
    document.body.appendChild(container);

    for (var i = 0; i < 20; i++) {
      var particle = document.createElement('div');
      particle.className = 'particle';
      var angle = (Math.PI * 2 / 20) * i;
      var distance = 40 + Math.random() * 80;
      var tx = Math.cos(angle) * distance;
      var ty = Math.sin(angle) * distance;
      particle.style.cssText =
        'background:' + colors[i % colors.length] + ';' +
        '--tx:' + tx + 'px;--ty:' + ty + 'px;' +
        'animation-delay:' + (Math.random() * 0.1) + 's;';
      container.appendChild(particle);
    }

    setTimeout(function() { container.remove(); }, 1000);
  }

  // リップルアニメーションをスタイルシートに追加
  (function() {
    var style = document.createElement('style');
    style.textContent = '@keyframes rippleAnim{to{transform:scale(2.5);opacity:0}}';
    document.head.appendChild(style);
  })();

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

    if (selectors.length === 0) return '';

    var css = selectors
      .map(function(s) { return s + '{display:none!important;visibility:hidden!important}'; })
      .join('');

    var selectorStr = selectors.join(',');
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
      "d.style.cssText='position:fixed;top:20px;right:20px;background:linear-gradient(135deg,#f72585,#7b61ff,#4cc9f0);color:#fff;padding:14px 24px;border-radius:16px;font-size:14px;font-weight:700;font-family:system-ui;z-index:999999;box-shadow:0 8px 32px rgba(123,97,255,0.4);backdrop-filter:blur(10px)';" +
      "d.textContent='CleanBrowse: '+count+' blocked';" +
      "document.body.appendChild(d);" +
      "setTimeout(function(){d.style.transition='all 0.5s cubic-bezier(0.16,1,0.3,1)';d.style.opacity='0';d.style.transform='translateY(-20px)';setTimeout(function(){d.remove()},500)},3000);" +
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

  // フォールバックコピー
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
      deleteBtn.textContent = '\u00d7';
      deleteBtn.setAttribute('aria-label', '削除');
      deleteBtn.addEventListener('click', function() {
        item.style.animation = 'itemSlideOut 0.3s ease forwards';
        setTimeout(function() {
          settings = removeCustomSelector(index);
          renderCustomSelectors();
          updateBookmarklet();
        }, 300);
      });

      item.appendChild(text);
      item.appendChild(deleteBtn);
      list.appendChild(item);
    });

    // 削除アニメーション追加
    var style = document.getElementById('dynamic-styles');
    if (!style) {
      style = document.createElement('style');
      style.id = 'dynamic-styles';
      style.textContent = '@keyframes itemSlideOut{to{opacity:0;transform:translateX(30px);height:0;padding:0;margin:0;border:0}}';
      document.head.appendChild(style);
    }
  }

  // DOMContentLoaded で初期化
  document.addEventListener('DOMContentLoaded', init);
})();
