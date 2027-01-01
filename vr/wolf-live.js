/*!
 * WolfLive Co-Browsing Module v1.0 (WolfTour & WolfEstate)
 * © 2026 Wolf Studio | Кирилл Бахарев
 */
'use strict';

(function () {
  var cfg = window.WOLF_ONLINE_CFG || {};
  var ZHK_ID = String(cfg.zhkId || '').trim();
  var API_URL = String(cfg.apiUrl || '').trim();
  if (!ZHK_ID || !API_URL) return;

  var params = new URLSearchParams(window.location.search);
  var joinCode = String(params.get('online') || '').trim();
  var isHostAuto = params.get('host') === '1';
  var pendingHostLaunch = false;

  var SESSION_KEY = 'wolflive_auth_' + ZHK_ID;
  var HOST_ROOM_KEY = 'wolflive_host_room';
  var hostRoom = null;
  var pushTimer = null;
  var pollTimer = null;
  var lastStateJson = '';
  var clientDetached = false;

  var style = document.createElement('style');
  style.textContent = [
    '.wl-backdrop{position:fixed;inset:0;z-index:99990;background:rgba(10,14,22,.72);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,-apple-system,sans-serif;}',
    '.wl-backdrop.is-hidden{display:none!important;}',
    '.wl-modal{position:relative;width:100%;max-width:420px;background:#14181d;border:1px solid #2c353f;border-radius:14px;padding:20px;color:#fff;box-shadow:0 16px 40px rgba(0,0,0,.65);}',
    '.wl-close{position:absolute;top:10px;right:12px;background:none;border:none;color:#94a3b8;font-size:22px;cursor:pointer;}',
    '.wl-title{font-size:17px;font-weight:700;margin-bottom:6px;color:#fff;}',
    '.wl-sub{font-size:12.5px;color:#94a3b8;margin-bottom:14px;}',
    '.wl-inp{width:100%;padding:10px 12px;background:#0b0d10;border:1px solid #334155;border-radius:8px;color:#fff;font-size:14px;margin-bottom:10px;box-sizing:border-box;user-select:text!important;}',
    '.wl-btn{width:100%;padding:10px 14px;border:none;border-radius:8px;background:#007bff;color:#fff;font-size:13.5px;font-weight:600;cursor:pointer;}',
    '.wl-btn:hover{background:#0062cc;}',
    '.wl-err{color:#f87171;font-size:13px;font-weight:600;margin-bottom:10px;display:none;}',
    '.wl-proj-list{max-height:52vh;overflow-y:auto;display:flex;flex-direction:column;gap:8px;margin-top:10px;}',
    '.wl-proj-item{display:flex;align-items:center;justify-content:space-between;gap:10px;background:#1a2026;border:1px solid #2c353f;padding:10px 12px;border-radius:8px;font-size:13px;}',
    '.wl-proj-btn{padding:6px 11px;border:none;border-radius:6px;background:#16a34a;color:#fff;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap;}',
    '.wl-bar{position:fixed;top:46px;left:50%;transform:translateX(-50%);z-index:38;display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;background:rgba(15,23,42,.92);border:1px solid rgba(56,189,248,.55);border-radius:999px;padding:5px 12px;color:#fff;font-size:12px;box-shadow:0 6px 20px rgba(0,0,0,.5);font-family:system-ui,sans-serif;}',
    '.mobile .wl-bar{top:62px;left:auto;right:10px;transform:none;padding:4px 9px;font-size:11px;gap:5px;max-width:calc(100vw - 115px);}',
    '.wl-bar button{padding:4px 10px;border:none;border-radius:999px;font-size:11.5px;font-weight:600;cursor:pointer;position:relative;display:inline-flex;align-items:center;gap:4px;}',
    '.mobile .wl-bar button{padding:3px 7px;font-size:10.5px;}',
    '.wl-side-dock{position:fixed;top:116px;left:16px;z-index:38;display:flex;flex-direction:column;align-items:flex-start;gap:8px;font-family:system-ui,sans-serif;}',
    '.mobile .wl-side-dock{top:112px;left:10px;gap:7px;}',
    '.wl-dock-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;padding:0;border-radius:50%;background:rgba(15,23,42,.88);border:1px solid rgba(148,163,184,.35);color:#fff;font-size:15px;font-weight:600;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.45);backdrop-filter:blur(6px);transition:all .2s ease;}',
    '.wl-dock-btn:hover{background:rgba(30,41,59,.95);border-color:#38bdf8;}',
    '.wl-ctrl-icon-btn{cursor:default;}',
    '.wl-ctrl-icon-btn.is-allowed{border-color:#22c55e;background:rgba(20,83,45,.88);color:#86efac;box-shadow:0 0 14px rgba(34,197,94,.35);}',
    '.wl-ctrl-icon-btn.is-locked{border-color:rgba(248,113,113,.5);background:rgba(15,23,42,.85);color:#cbd5e1;}',
    '.wl-status-dot{display:inline-block;width:10px;height:10px;border-radius:50%;background:#eab308;box-shadow:0 0 8px rgba(234,179,8,.7);flex-shrink:0;}',
    '.wl-status-dot.is-online{background:#22c55e;box-shadow:0 0 8px rgba(34,197,94,.8);}',
    '.wl-status-dot.is-offline{background:#ef4444;box-shadow:0 0 8px rgba(239,68,68,.8);}',
    '.wl-badge{position:absolute;top:-5px;right:-4px;background:#ef4444;color:#fff;font-size:10px;font-weight:700;min-width:16px;height:16px;line-height:16px;border-radius:999px;text-align:center;padding:0 4px;display:none;}',
    '.wl-chat-box{position:fixed;top:160px;left:16px;width:min(340px,calc(100vw - 32px));background:rgba(15,23,42,.96);border:1px solid #334155;border-radius:14px;box-shadow:0 14px 36px rgba(0,0,0,.65);z-index:39;display:none;flex-direction:column;overflow:hidden;font-family:system-ui,sans-serif;color:#fff;}',
    '.mobile .wl-chat-box{top:156px;left:10px;width:min(330px,calc(100vw - 20px));}',
    '.wl-chat-box.is-open{display:flex;}',
    '.wl-chat-head{display:flex;align-items:center;justify-content:space-between;padding:9px 12px;background:#1e293b;border-bottom:1px solid #334155;font-size:12.5px;font-weight:600;}',
    '.wl-chat-msgs{max-height:210px;min-height:105px;overflow-y:auto;touch-action:pan-y;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:10px;display:flex;flex-direction:column;gap:6px;font-size:12.5px;}',
    '.wl-msg{max-width:82%;padding:7px 10px;border-radius:10px;line-height:1.35;word-break:break-word;}',
    '.wl-msg.mine{align-self:flex-end;background:#0284c7;color:#fff;border-bottom-right-radius:3px;}',
    '.wl-msg.theirs{align-self:flex-start;background:#1e293b;color:#e2e8f0;border:1px solid #334155;border-bottom-left-radius:3px;}',
    '.wl-msg-meta{font-size:10px;opacity:.7;margin-bottom:2px;}',
    '.wl-chat-form{display:flex;gap:6px;padding:8px;border-top:1px solid #334155;background:#0f172a;}',
    '.wl-chat-inp{flex:1;padding:7px 10px;border-radius:8px;border:1px solid #334155;background:#1e293b;color:#fff;font-size:12.5px;outline:none;user-select:text!important;}',
    '.wl-chat-send{padding:7px 12px;border:none;border-radius:8px;background:#0284c7;color:#fff;font-size:12px;font-weight:600;cursor:pointer;}',
    '.wl-lock-shield{position:fixed;inset:0;z-index:35;background:transparent;touch-action:none;cursor:not-allowed;display:none;}',
    '.wl-lock-shield.is-active{display:block;}'
  ].join('\n');
  document.head.appendChild(style);

  function mountWatermarkButton() {
    var wmCard = document.getElementById('wolf-watermark-card');
    if (!wmCard || document.getElementById('wl-open-cabinet-btn')) return;

    var msgBar = document.getElementById('wm-card-messengers');
    if (!msgBar) {
      msgBar = document.createElement('div');
      msgBar.id = 'wm-card-messengers';
      msgBar.className = 'wm-card-messengers';
      var tutBtn = document.getElementById('wm-open-tutorial-btn');
      if (tutBtn) wmCard.insertBefore(msgBar, tutBtn);
      else wmCard.appendChild(msgBar);
    }
    msgBar.classList.remove('is-hidden');

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'wl-open-cabinet-btn';
    btn.className = 'wm-msg-btn';
    btn.title = 'Личный кабинет менеджера';
    btn.setAttribute('aria-label', 'Личный кабинет менеджера');
    btn.style.marginLeft = 'auto';
    btn.style.padding = '0';
    btn.style.cursor = 'pointer';
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      wmCard.classList.add('is-hidden');
      openCabinetModal();
    });
    msgBar.appendChild(btn);
  }


  var backdrop = document.createElement('div');
  backdrop.className = 'wl-backdrop is-hidden';
  backdrop.innerHTML =
    '<div class="wl-modal">' +
      '<button type="button" class="wl-close" id="wlCloseModal">&times;</button>' +
      '<div id="wlAuthView">' +
        '<div class="wl-title">Личный кабинет менеджера</div>' +
        '<div class="wl-sub">Введите персональный код доступа для запуска онлайн-показа</div>' +
        '<input type="text" id="wlPassInp" class="wl-inp" placeholder="Введите код доступа" autocomplete="off">' +
        '<div id="wlErrBox" class="wl-err">Не верный код</div>' +
        '<div id="wlLoadingBox" style="display:none;color:#38bdf8;font-size:13px;font-weight:600;margin-bottom:10px;">⏳ Проверка кода и подключение к серверу...</div>' +
        '<button type="button" id="wlLoginBtn" class="wl-btn">Войти</button>' +
      '</div>' +
      '<div id="wlCabinetView" style="display:none;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;padding-right:22px;">' +
          '<div class="wl-title" id="wlCabTitle">Проекты ЖК</div>' +
          '<button type="button" id="wlLogoutBtn" style="background:none;border:none;color:#f87171;font-size:12px;cursor:pointer;">Выйти</button>' +
        '</div>' +
        '<div class="wl-sub">Выберите объект для демонстрации клиенту:</div>' +
        '<div class="wl-proj-list" id="wlProjList"></div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(backdrop);

  ['pointerdown', 'touchstart', 'wheel'].forEach(function (ev) {
    backdrop.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true });
  });

  document.getElementById('wlCloseModal').onclick = function () { backdrop.classList.add('is-hidden'); };
  document.getElementById('wlLogoutBtn').onclick = function () {
    try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
    document.getElementById('wlCabinetView').style.display = 'none';
    document.getElementById('wlAuthView').style.display = 'block';
    document.getElementById('wlPassInp').value = '';
  };

  async function apiCall(payload, timeoutMs) {
    var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, timeoutMs || 4500) : null;
    try {
      var opts = { method: 'POST', body: JSON.stringify(payload) };
      if (ctrl) opts.signal = ctrl.signal;
      var r = await fetch(API_URL, opts);
      return await r.json();
    } catch (e) {
      return { ok: false, error: 'Ошибка сети' };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
  function renderProjects(authData) {
    document.getElementById('wlAuthView').style.display = 'none';
    document.getElementById('wlCabinetView').style.display = 'block';
    document.getElementById('wlCabTitle').textContent = authData.title || 'Онлайн-показ';
    var listEl = document.getElementById('wlProjList');
    listEl.innerHTML = '';

    var items = [];
    if (authData.role === 'admin' && authData.zhkList) {
      Object.keys(authData.zhkList).forEach(function (zk) {
        var zObj = authData.zhkList[zk];
        (zObj.projects || []).forEach(function (p) {
          items.push({ zhkTitle: zObj.title || zk, title: p.title, url: p.url });
        });
      });
    } else {
      (authData.projects || []).forEach(function (p) {
        items.push({ zhkTitle: '', title: p.title, url: p.url });
      });
    }

    items.forEach(function (it) {
      var row = document.createElement('div');
      row.className = 'wl-proj-item';
      var label = it.zhkTitle ? ('<span style="color:#38bdf8;font-size:11px;display:block;">' + it.zhkTitle + '</span>' + it.title) : it.title;
      row.innerHTML = '<div>' + label + '</div><button type="button" class="wl-proj-btn">▶ Запустить</button>';
      row.querySelector('button').onclick = function () {
        backdrop.classList.add('is-hidden');
        var cleanCur = (window.location.origin + window.location.pathname).replace(/\/+$/, '');
        var cleanTarget = String(it.url || '').split('?')[0].replace(/\/+$/, '');
        if (cleanTarget && cleanTarget !== cleanCur) {
          window.location.href = it.url + (it.url.indexOf('?') === -1 ? '?' : '&') + 'host=1';
        } else {
          startHostBroadcast();
        }
      };
      listEl.appendChild(row);
    });
  }

  function openCabinetModal() {
    backdrop.classList.remove('is-hidden');
    document.getElementById('wlErrBox').style.display = 'none';
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch (e) {}
    if (saved && saved.ok) renderProjects(saved);
  }

  document.getElementById('wlLoginBtn').onclick = async function () {
    var btn = this;
    var pass = document.getElementById('wlPassInp').value.trim();
    var errBox = document.getElementById('wlErrBox');
    var loadBox = document.getElementById('wlLoadingBox');
    errBox.style.display = 'none';
    if (!pass) {
      errBox.textContent = 'Введите код доступа';
      errBox.style.display = 'block';
      return;
    }
    btn.disabled = true;
    btn.textContent = '⏳ Вход...';
    if (loadBox) loadBox.style.display = 'block';
    try {
      var res = await apiCall({ action: 'auth', zhkId: ZHK_ID, password: pass }, 8000);
      if (res && res.ok) {
        try { localStorage.setItem(SESSION_KEY, JSON.stringify(res)); } catch (e) {}
        if (pendingHostLaunch) {
          pendingHostLaunch = false;
          backdrop.classList.add('is-hidden');
          startHostBroadcast(null);
        } else {
          renderProjects(res);
        }
      } else {
        errBox.textContent = (res && res.error === 'Ошибка сети') ? '⚠️ Сервер долго отвечает, попробуйте ещё раз' : 'Не верный код';
        errBox.style.display = 'block';
      }
    } finally {
      btn.disabled = false;
      btn.textContent = 'Войти';
      if (loadBox) loadBox.style.display = 'none';
    }
  };

  var targetCam = null;
  var curSmoothCam = null;
  var localUserInteracting = false;
  var lastRemoteTs = 0;
  var lastLocalSig = '';
  var lastKnownRoomState = null;
  var isFirstGuestSync = !isHostAuto && Boolean(joinCode);

  function getActiveSceneIdNow() {
    if (window.currentActiveSceneId) return String(window.currentActiveSceneId);
    if (window.APP_DATA && Array.isArray(window.APP_DATA.scenes) && window.APP_DATA.scenes[0]) {
      return String(window.APP_DATA.scenes[0].id);
    }
    return '';
  }

  function isMinimapOpenNow() {
    var w = document.getElementById('mini-map-wrapper');
    return Boolean(w && w.classList.contains('active-state'));
  }

  function setMinimapOpenSilently(open) {
    var w = document.getElementById('mini-map-wrapper');
    var b = document.getElementById('mini-map-toggle-btn');
    if (!w || !b || w.classList.contains('active-state') === Boolean(open)) return;
    if (open) b.click();
    else {
      var cl = document.getElementById('mini-map-close-btn');
      if (cl) cl.click();
    }
  }

  function setRepairSwitchSilently(val) {
    var sw = document.getElementById('finish-variant-toggle-btn');
    if (!sw || Boolean(sw.checked) === Boolean(val)) return;
    sw.checked = Boolean(val);
    sw.dispatchEvent(new Event('change'));
  }

  function setCompareModeSilently(mode) {
    if (typeof window._wolfSetRepairCompareMode === 'function') {
      window._wolfSetRepairCompareMode(mode);
    }
  }

  function setSliderRatioSilently(ratio) {
    if (typeof window._wolfSetSliderRatio === 'function' && typeof ratio === 'number') {
      window._wolfSetSliderRatio(ratio);
    }
  }

  var chatMessages = new Array();
  var pendingChatCount = 0;
  var chatOpen = false;
  var unreadCount = 0;
  var onChatUpdateFn = null;

  function getActiveView() {
    if (!window.viewer) return null;
    if (typeof window.viewer.view === 'function') {
      var v1 = window.viewer.view();
      if (v1) return v1;
    }
    if (typeof window.viewer.scene === 'function') {
      var sc = window.viewer.scene();
      if (sc && typeof sc.view === 'function') return sc.view();
    }
    return null;
  }

  var activeController = 'host'; // 'host' | 'guest' — кто сейчас за рулём
  var isControllerNow = false;
  var isApplyingRemoteCam = false;
  var camDirtyByUser = false;

  function startSmoothCameraLoop() {
    var lastFrameTs = performance.now();
    function step(now) {
      var dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTs) / 1000));
      lastFrameTs = now;

      if (!isControllerNow && targetCam && window.viewer) {
        window.viewer._velYaw = 0;
        window.viewer._velPitch = 0;
        var v = getActiveView();
        if (v) {
          var curY = v.yaw();
          var curP = v.pitch();
          var curF = v.fov();
          var dYaw = targetCam.yaw - curY;
          while (dYaw > Math.PI) dYaw -= Math.PI * 2;
          while (dYaw < -Math.PI) dYaw += Math.PI * 2;
          var dPitch = targetCam.pitch - curP;
          var dFov = targetCam.fov - curF;

          if (Math.abs(dYaw) > 0.0003 || Math.abs(dPitch) > 0.0003 || Math.abs(dFov) > 0.0003) {
            var ease = 1 - Math.exp(-4.5 * dt);
            isApplyingRemoteCam = true;
            v.setParameters({
              yaw: curY + dYaw * ease,
              pitch: curP + dPitch * ease,
              fov: curF + dFov * ease
            });
            window.viewer._dirty = true;
            if (typeof window.viewer.emit === 'function') window.viewer.emit('viewChange');
            isApplyingRemoteCam = false;
          } else {
            targetCam = null;
          }
        }
      }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function capturePlayerState() {
    var st = {};
    var v = getActiveView();
    if (window.viewer) {
      if (v) {
        st.yaw = Number(v.yaw().toFixed(4));
        st.pitch = Number(v.pitch().toFixed(4));
        st.fov = Number(v.fov().toFixed(4));
      }
      var scId = getActiveSceneIdNow();
      if (scId) st.sceneId = scId;
      if (typeof window._wolfGetRepairCompareState === 'function') {
        var rSt = window._wolfGetRepairCompareState();
        st.compareMode = rSt.mode;
        st.splitRatio = Number(rSt.splitRatio.toFixed(3));
        st.repair = rSt.repair;
      } else {
        var sw = document.getElementById('finish-variant-toggle-btn');
        if (sw) st.repair = Boolean(sw.checked);
      }
      st.mapOpen = isMinimapOpenNow();
      if (typeof window._wolfGetDollhouseState === 'function') {
        st.dh = window._wolfGetDollhouseState();
      }
    }
    if (chatMessages.length) st.chat = chatMessages.slice(-30);
    return st;
  }

  function makeSignature(st) {
    return JSON.stringify({
      y: st.yaw, p: st.pitch, f: st.fov,
      s: st.sceneId, r: st.repair, cm: st.compareMode, sr: st.splitRatio, m: st.mapOpen,
      dh: st.dh || null,
      c: st.chat && st.chat.length ? st.chat[st.chat.length - 1].id : ''
    });
  }

  function applyRemoteState(st, canApplyView, snapImmediately) {
    if (!st) return;
    lastKnownRoomState = Object.assign({}, lastKnownRoomState || {}, st);

    if (Array.isArray(st.chat) && typeof onChatUpdateFn === 'function') {
      onChatUpdateFn(st.chat, Boolean(snapImmediately));
    }

    if (!canApplyView) return;

    var targetViewObj = (typeof st.yaw === 'number') ? { yaw: st.yaw, pitch: st.pitch, fov: st.fov || 1.3 } : null;

    if (typeof st.compareMode === 'string') {
      setCompareModeSilently(st.compareMode);
    }
    if (st.compareMode === 'slider' && typeof st.splitRatio === 'number') {
      setSliderRatioSilently(st.splitRatio);
    } else if (typeof st.repair === 'boolean') {
      setRepairSwitchSilently(st.repair);
    }

    var curScAfterRepair = getActiveSceneIdNow();
    if (st.sceneId && (snapImmediately || st.sceneId !== curScAfterRepair) && typeof window.editorSwitchToScene === 'function') {
      isApplyingRemoteCam = true;
      window.editorSwitchToScene(st.sceneId, targetViewObj);
      isApplyingRemoteCam = false;
    }

    if (typeof st.mapOpen === 'boolean') {
      setMinimapOpenSilently(st.mapOpen);
    }

    if (st.dh && typeof window._wolfApplyDollhouseState === 'function') {
      window._wolfApplyDollhouseState(st.dh);
    }

    if (targetViewObj) {
      if (snapImmediately) {
        var vNow = getActiveView();
        if (vNow) {
          isApplyingRemoteCam = true;
          vNow.setParameters(targetViewObj);
          if (window.viewer) {
            window.viewer._dirty = true;
            if (typeof window.viewer.emit === 'function') window.viewer.emit('viewChange');
          }
          isApplyingRemoteCam = false;
        }
        targetCam = null;
      } else {
        targetCam = targetViewObj;
      }
    }
  }

  function bindBidirectionalControls() {
    window._wolfNotifyLiveDirty = function () {
      camDirtyByUser = true;
    };
    if (window.viewer && typeof window.viewer.addEventListener === 'function') {
      window.viewer.addEventListener('viewChange', function () {
        if (!isApplyingRemoteCam) {
          camDirtyByUser = true;
        }
      });
    }
    var panoEl = document.getElementById('pano');
    if (panoEl) {
      panoEl.addEventListener('pointerdown', function () {
        localUserInteracting = true;
        targetCam = null;
      }, { passive: true });
      window.addEventListener('pointerup', function () {
        if (localUserInteracting) {
          setTimeout(function () { localUserInteracting = false; }, 140);
        }
      }, { passive: true });
    }
  }

  async function runSharedSession(code, isHost) {
    window.WOLF_LIVE_ACTIVE = true;
    if (typeof window._wolfResetTvIdle === 'function') window._wolfResetTvIdle();
    var startHint = document.getElementById('start-controls-hint');
    if (startHint) startHint.classList.remove('is-visible');

    var shareUrl = window.location.origin + window.location.pathname + '?online=' + code;
    var bar = document.createElement('div');
    bar.className = 'wl-bar';

    var lockShield = document.createElement('div');
    lockShield.className = 'wl-lock-shield';
    ['pointerdown', 'pointermove', 'pointerup', 'touchstart', 'touchmove', 'touchend', 'wheel', 'click', 'dblclick'].forEach(function (ev) {
      lockShield.addEventListener(ev, function (e) {
        e.preventDefault();
        e.stopPropagation();
      }, { passive: false });
    });
    document.body.appendChild(lockShield);

    var ICON_CHAT_SVG = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
    var ICON_RESYNC_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>';

    var sideDock = document.createElement('div');
    sideDock.className = 'wl-side-dock';
    var dockHtml = '<button type="button" id="wlChatToggleBtn" class="wl-dock-btn" title="Чат">' + ICON_CHAT_SVG + '<span id="wlChatBadge" class="wl-badge">0</span></button>';
    if (!isHost) {
      dockHtml += '<div id="wlGuestCtrlBadge" class="wl-dock-btn wl-ctrl-icon-btn is-locked" title="Управление у менеджера"></div>';
    }
    sideDock.innerHTML = dockHtml;
    document.body.appendChild(sideDock);

    if (isHost) {
      bar.innerHTML =
        '<span id="wlStatusLabel" title="Ожидание подключения клиента" style="display:inline-flex;align-items:center;gap:6px;"><span id="wlStatusDot" class="wl-status-dot"></span><b>' + code + '</b></span>' +
        '<button type="button" id="wlControlBtn" style="background:#f59e0b;color:#111;">⇄ Передать</button>' +
        '<button type="button" id="wlCopyLinkBtn" style="background:#007bff;color:#fff;">📋 Ссылка</button>';
      document.body.appendChild(bar);
    }

    var stopOnExit = function () {
      if (isHost) {
        try { sessionStorage.removeItem(HOST_ROOM_KEY); } catch (e) {}
      }
      if (navigator.sendBeacon) {
        navigator.sendBeacon(API_URL, JSON.stringify({ action: 'stop', code: code, role: isHost ? 'host' : 'guest' }));
      }
    };
    window.addEventListener('pagehide', stopOnExit);
    window.addEventListener('beforeunload', stopOnExit);

    var chatBox = document.createElement('div');
    chatBox.className = 'wl-chat-box';
    chatBox.innerHTML =
      '<div class="wl-chat-head"><span>💬 Чат показа</span><button type="button" id="wlChatCloseBtn" style="background:none;border:none;color:#94a3b8;font-size:16px;cursor:pointer;">&times;</button></div>' +
      '<div class="wl-chat-msgs" id="wlChatMsgs"></div>' +
      '<form class="wl-chat-form" id="wlChatForm"><input type="text" id="wlChatInp" class="wl-chat-inp" placeholder="Написать сообщение..." autocomplete="off"><button type="submit" class="wl-chat-send">➤</button></form>';
    document.body.appendChild(chatBox);

    ['pointerdown', 'touchstart', 'touchmove', 'wheel'].forEach(function (ev) {
      chatBox.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true });
    });

    var myRole = isHost ? 'host' : 'guest';
    var chatMsgsEl = document.getElementById('wlChatMsgs');
    var chatBadgeEl = document.getElementById('wlChatBadge');

    function updateBadge() {
      if (!chatBadgeEl) return;
      if (unreadCount > 0 && !chatOpen) {
        chatBadgeEl.textContent = String(unreadCount);
        chatBadgeEl.style.display = 'inline-block';
      } else {
        chatBadgeEl.style.display = 'none';
      }
    }

    function renderChatList() {
      if (!chatMsgsEl) return;
      chatMsgsEl.innerHTML = '';
      chatMessages.forEach(function (m) {
        var div = document.createElement('div');
        var isMine = m.sender === myRole;
        div.className = 'wl-msg ' + (isMine ? 'mine' : 'theirs');
        var who = isMine ? 'Вы' : (m.sender === 'host' ? 'Менеджер' : 'Клиент');
        var safeTxt = String(m.text || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        div.innerHTML = '<div class="wl-msg-meta">' + who + '</div>' + safeTxt;
        chatMsgsEl.appendChild(div);
      });
      chatMsgsEl.scrollTop = chatMsgsEl.scrollHeight;
    }

    onChatUpdateFn = function (remoteChat, silentHistory) {
      var known = new Set(chatMessages.map(function (m) { return m.id; }));
      var hasNew = false;
      remoteChat.forEach(function (m) {
        if (m && m.id && !known.has(m.id)) {
          known.add(m.id);
          chatMessages.push(m);
          if (!silentHistory && m.sender !== myRole) {
            hasNew = true;
            if (!chatOpen) unreadCount++;
          }
        }
      });
      chatMessages.sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); });
      if (chatMessages.length > 30) chatMessages = chatMessages.slice(-30);
      renderChatList();
      updateBadge();
      if (hasNew && !silentHistory) {
        try {
          var Ctx = window.AudioContext || window.webkitAudioContext;
          if (Ctx) {
            var ac = new Ctx(), osc = ac.createOscillator(), g = ac.createGain();
            osc.frequency.value = 880;
            g.gain.setValueAtTime(0.05, ac.currentTime);
            g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.15);
            osc.connect(g); g.connect(ac.destination); osc.start(); osc.stop(ac.currentTime + 0.15);
          }
        } catch (e) {}
      }
    };

    document.getElementById('wlChatToggleBtn').onclick = function () {
      chatOpen = !chatOpen;
      chatBox.classList.toggle('is-open', chatOpen);
      if (chatOpen) { unreadCount = 0; updateBadge(); renderChatList(); }
    };
    document.getElementById('wlChatCloseBtn').onclick = function () {
      chatOpen = false;
      chatBox.classList.remove('is-open');
    };
    document.getElementById('wlChatForm').onsubmit = function (e) {
      e.preventDefault();
      var inp = document.getElementById('wlChatInp');
      var txt = inp.value.trim();
      if (!txt) return;
      inp.value = '';
      chatMessages.push({ id: myRole + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6), sender: myRole, text: txt, ts: Date.now() });
      if (chatMessages.length > 30) chatMessages = chatMessages.slice(-30);
      pendingChatCount++;
      renderChatList();
      syncLoop();
    };

    if (isHost) {
      document.getElementById('wlCopyLinkBtn').onclick = function () {
        var b = this;
        if (navigator.clipboard) navigator.clipboard.writeText(shareUrl).catch(function () {});
        b.textContent = '✓ Скопировано';
        setTimeout(function () { b.textContent = '📋 Ссылка'; }, 1600);
      };
    }

    bindBidirectionalControls();
    startSmoothCameraLoop();

    var ICON_CTRL_ALLOWED = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3l14 9-6.5 1.5L11 20z"/></svg>';
    var ICON_CTRL_LOCKED = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3l14 9-6.5 1.5L11 20z"/><line x1="3" y1="3" x2="21" y2="21" stroke="#f87171" stroke-width="2.2"/></svg>';

    var pendingControlSwitch = false;
    var lastGuestStatus = 'waiting'; // 'waiting' | 'online' | 'offline' | 'net_error'
    var lastGuestErrorText = '';
    var pendingGuestError = '';

    if (!isHost) {
      window.addEventListener('error', function (ev) {
        pendingGuestError = (ev && ev.message) ? String(ev.message) : 'Ошибка скрипта у клиента';
      });
      var resyncBtn = document.getElementById('wlGuestResyncBtn');
      if (resyncBtn) {
        resyncBtn.onclick = function () {
          lastRemoteTs = 0;
          targetCam = null;
          inFlight = false;
          syncLoop();
        };
      }
    }

    function renderHostStatusLine() {
      if (!isHost) return;
      var statusEl = document.getElementById('wlStatusLabel');
      var dotEl = document.getElementById('wlStatusDot');
      if (!statusEl || !dotEl) return;

      dotEl.classList.remove('is-online', 'is-offline');
      if (lastGuestStatus === 'net_error') {
        dotEl.classList.add('is-offline');
        statusEl.title = 'Сбой интернета у менеджера — переподключение...';
        return;
      }
      if (lastGuestErrorText) {
        dotEl.classList.add('is-offline');
        statusEl.title = 'У клиента возникла ошибка (' + lastGuestErrorText + ') — попросите его нажать ↻';
        return;
      }
      if (lastGuestStatus === 'online') {
        dotEl.classList.add('is-online');
        statusEl.title = 'Клиент в эфире';
      } else if (lastGuestStatus === 'offline') {
        dotEl.classList.add('is-offline');
        statusEl.title = 'Клиент отключился или завис (попросите нажать ↻ или открыть ссылку заново)';
      } else {
        statusEl.title = 'Ожидание подключения клиента';
      }
    }

    function updateControlUI(ctrl) {
      activeController = (ctrl === 'guest') ? 'guest' : 'host';
      desiredHostController = activeController;
      isControllerNow = (isHost && activeController === 'host') || (!isHost && activeController === 'guest');
      lockShield.classList.toggle('is-active', !isControllerNow);

      if (isControllerNow) {
        targetCam = null;
        lastLocalSig = '';
        camDirtyByUser = true;
      }

      if (isHost) {
        renderHostStatusLine();
        var ctrlBtn = document.getElementById('wlControlBtn');
        if (ctrlBtn) {
          if (activeController === 'host') {
            ctrlBtn.textContent = '⇄ Передать';
            ctrlBtn.style.background = '#f59e0b';
            ctrlBtn.style.color = '#111';
          } else {
            ctrlBtn.textContent = '⇄ Забрать';
            ctrlBtn.style.background = '#16a34a';
            ctrlBtn.style.color = '#fff';
          }
        }
      } else {
        var guestBadge = document.getElementById('wlGuestCtrlBadge');
        if (guestBadge) {
          if (activeController === 'guest') {
            guestBadge.classList.remove('is-locked');
            guestBadge.classList.add('is-allowed');
            guestBadge.innerHTML = ICON_CTRL_ALLOWED;
            guestBadge.title = 'Управление передано вам';
          } else {
            guestBadge.classList.remove('is-allowed');
            guestBadge.classList.add('is-locked');
            guestBadge.innerHTML = ICON_CTRL_LOCKED;
            guestBadge.title = 'Показ ведёт менеджер';
          }
        }
      }
    }

    var desiredHostController = 'host';
    if (isHost) {
      var ctrlBtnEl = document.getElementById('wlControlBtn');
      if (ctrlBtnEl) {
        ctrlBtnEl.onclick = function () {
          desiredHostController = (desiredHostController === 'host') ? 'guest' : 'host';
          pendingControlSwitch = true;
          lastLocalSig = '';
          updateControlUI(desiredHostController);
          syncLoop();
        };
      }
    }

    updateControlUI('host');

    function cleanupLiveSession(cleanUrl) {
      window.WOLF_LIVE_ACTIVE = false;
      active = false;
      if (bgWorker) { try { bgWorker.terminate(); } catch (e) {} }
      if (bar && bar.parentNode) bar.remove();
      if (sideDock && sideDock.parentNode) sideDock.remove();
      if (chatBox && chatBox.parentNode) chatBox.remove();
      if (lockShield && lockShield.parentNode) lockShield.remove();
      if (cleanUrl) {
        params.delete('online');
        try { window.history.replaceState({}, '', window.location.pathname + (params.toString() ? '?' + params.toString() : '')); } catch (e) {}
      }
    }

    var prevSc = getActiveSceneIdNow();
    var active = true;
    var inFlight = false;
    var inFlightStartedAt = 0;
    var failStreak = 0;
    var lastLocalCamTs = 0;
    var lastCtrlSeq = -1;

    async function syncLoop() {
      if (!active) return;
      if (inFlight) {
        if ((Date.now() - inFlightStartedAt) < 5500) return;
        inFlight = false;
      }
      inFlight = true;
      inFlightStartedAt = Date.now();

      var res = null;
      var sentChatCount = 0;
      try {
        sentChatCount = pendingChatCount;
        var hasChat = sentChatCount > 0;
        var hadCtrlSwitch = pendingControlSwitch;

        var payload = { action: 'sync', code: code, role: isHost ? 'host' : 'guest' };
        if (!isHost) {
          if (pendingGuestError) {
            payload.guestError = pendingGuestError;
            pendingGuestError = '';
          } else {
            payload.guestOk = true;
          }
        }

        if (isControllerNow) {
          var curSt = capturePlayerState();
          if (curSt.sceneId && curSt.sceneId !== prevSc) {
            curSt.sceneChanged = true;
            prevSc = curSt.sceneId;
          }
          var sig = makeSignature(curSt);
          var heartbeatDue = (Date.now() - lastLocalCamTs) > 1200;
          var needPush = (sig !== lastLocalSig) || camDirtyByUser || hasChat || Boolean(curSt.sceneChanged) || hadCtrlSwitch || heartbeatDue;
          camDirtyByUser = false;

          if (needPush) {
            lastLocalSig = sig;
            if (isHost) curSt.controller = desiredHostController;
            lastLocalCamTs = Math.max(Date.now(), lastLocalCamTs + 1);
            curSt.stateTs = lastLocalCamTs;
            if (hadCtrlSwitch) curSt.sceneChanged = true;
            payload.state = curSt;
          }
        } else if (hasChat || hadCtrlSwitch) {
          var passiveSt = {
            chat: chatMessages.slice(-30)
          };
          if (isHost) passiveSt.controller = desiredHostController;
          payload.state = passiveSt;
        }

        res = await apiCall(payload, 4000);
        if (res && res.ok) {
          pendingChatCount = Math.max(0, pendingChatCount - sentChatCount);
          if (hadCtrlSwitch) pendingControlSwitch = false;
        }
      } finally {
        inFlight = false;
      }
      if (!active) return;

      if (!res || typeof res.active === 'undefined') {
        failStreak++;
        if (isHost) {
          if (failStreak >= 3 && lastGuestStatus !== 'net_error') {
            lastGuestStatus = 'net_error';
            renderHostStatusLine();
          }
        } else if (failStreak >= 15) {
          cleanupLiveSession(true);
        }
        return;
      }

      failStreak = 0;

      if (!res.active) {
        if (isHost) {
          try { sessionStorage.removeItem(HOST_ROOM_KEY); } catch (e) {}
          cleanupLiveSession(false);
        } else {
          cleanupLiveSession(true);
        }
        return;
      }

      if (isHost) {
        var nextGuestStatus = res.guestOnline ? 'online' : (res.guestEverJoined ? 'offline' : 'waiting');
        var nextGuestErr = res.guestError || '';
        if (nextGuestStatus !== lastGuestStatus || nextGuestErr !== lastGuestErrorText) {
          lastGuestStatus = nextGuestStatus;
          lastGuestErrorText = nextGuestErr;
          renderHostStatusLine();
        }
      }

      if (res.state) {
        var incomingTs = Number(res.stateTs || 0);
        var incomingCtrlSeq = Number(res.ctrlSeq || 0);

        if (isFirstGuestSync) {
          isFirstGuestSync = false;
          lastRemoteTs = incomingTs;
          lastCtrlSeq = incomingCtrlSeq;
          prevSc = res.state.sceneId || prevSc;
          applyRemoteState(res.state, true, true);
          if (!isHost && res.state.controller) {
            updateControlUI(res.state.controller);
          }
        } else {
          // У клиента меняем значок прав только если счётчик переключений на сервере реально вырос
          if (!isHost && res.state.controller && incomingCtrlSeq >= lastCtrlSeq) {
            lastCtrlSeq = incomingCtrlSeq;
            if (res.state.controller !== activeController) {
              updateControlUI(res.state.controller);
            }
          }
          if (incomingTs > lastRemoteTs) {
            lastRemoteTs = incomingTs;
            prevSc = res.state.sceneId || prevSc;
            applyRemoteState(res.state, !isControllerNow, false);
          }
        }
      }
    }

    var lastActiveMoveTs = Date.now();
    var lastIdleTickTs = 0;

    // Фоновый Web Worker таймер: 90 мс при движении, 450 мс в покое (снижает число запросов в 5 раз без задержек)
    var bgWorker = null;
    var onWorkerTick = function () {
      if (!active) return;
      var now = Date.now();
      if (camDirtyByUser || pendingChatCount > 0 || pendingControlSwitch) {
        lastActiveMoveTs = now;
      }
      var isBurst = (now - lastActiveMoveTs) < 1500;
      if (isBurst || (now - lastIdleTickTs) >= 450) {
        lastIdleTickTs = now;
        syncLoop();
      }
    };
    try {
      var blob = new Blob(['setInterval(function(){postMessage(1);}, 90);'], { type: 'application/javascript' });
      bgWorker = new Worker(URL.createObjectURL(blob));
      bgWorker.onmessage = onWorkerTick;
    } catch (e) {
      setInterval(onWorkerTick, 90);
    }

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && active) syncLoop();
    });

    syncLoop();
  }

  async function startHostBroadcast(existingCode) {
    if (hostRoom) return;
    var code = existingCode;
    if (!code) {
      var initSt = capturePlayerState();
      initSt.stateTs = Date.now();
      var res = await apiCall({ action: 'start', zhkId: ZHK_ID, projectId: window.location.pathname, state: initSt });
      if (!res || !res.ok) {
        alert('Ошибка запуска эфира: ' + ((res && res.error) || 'нет ответа от функции'));
        return;
      }
      code = res.code;
    }
    hostRoom = code;
    try { sessionStorage.setItem(HOST_ROOM_KEY, code); } catch (e) {}
    runSharedSession(code, true);
  }

  function init() {
    if (!window.viewer) {
      setTimeout(init, 60);
      return;
    }
    mountWatermarkButton();
    var savedHostRoom = null;
    try { savedHostRoom = sessionStorage.getItem(HOST_ROOM_KEY); } catch (e) {}

    var savedAuth = null;
    try { savedAuth = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch (e) {}
    var isAuthorized = Boolean(savedAuth && savedAuth.ok);

    if (joinCode) {
      runSharedSession(joinCode, false);
    } else if (isAuthorized && (isHostAuto || savedHostRoom)) {
      if (isHostAuto) {
        params.delete('host');
        try { window.history.replaceState({}, '', window.location.pathname + (params.toString() ? '?' + params.toString() : '')); } catch (e) {}
      }
      startHostBroadcast(savedHostRoom || null);
    } else if (isHostAuto && !isAuthorized) {
      params.delete('host');
      try { window.history.replaceState({}, '', window.location.pathname + (params.toString() ? '?' + params.toString() : '')); } catch (e) {}
      pendingHostLaunch = true;
      openCabinetModal();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
