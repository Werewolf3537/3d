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

  var SESSION_KEY = 'wolflive_auth_' + ZHK_ID;
  var HOST_ROOM_KEY = 'wolflive_host_room';
  var hostRoom = null;
  var pushTimer = null;
  var pollTimer = null;
  var lastStateJson = '';
  var clientDetached = false;
  var lastAppliedTs = 0;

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
    '.wl-bar{position:fixed;top:46px;left:50%;transform:translateX(-50%);z-index:99980;display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;background:rgba(15,23,42,.92);border:1px solid #38bdf8;border-radius:999px;padding:6px 14px;color:#fff;font-size:12.5px;box-shadow:0 6px 20px rgba(0,0,0,.55);font-family:system-ui,sans-serif;}',
    '.wl-bar button{padding:4px 10px;border:none;border-radius:999px;font-size:11.5px;font-weight:600;cursor:pointer;}',
    '.wl-laser{position:fixed;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:rgba(239,68,68,.85);border:2px solid #fff;box-shadow:0 0 16px #ef4444;pointer-events:none;z-index:99970;transition:opacity .25s;}'
  ].join('\n');
  document.head.appendChild(style);

  function mountWatermarkButton() {
    var wmCard = document.getElementById('wolf-watermark-card');
    if (!wmCard || document.getElementById('wl-open-cabinet-btn')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'wl-open-cabinet-btn';
    btn.className = 'wm-tutorial-btn';
    btn.style.marginTop = '6px';
    btn.style.background = 'rgba(22, 163, 74, 0.88)';
    btn.innerHTML = '<span>🔐 Личный кабинет менеджера</span>';
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      wmCard.classList.add('is-hidden');
      openCabinetModal();
    });
    wmCard.appendChild(btn);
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

  async function apiCall(payload) {
    try {
      var r = await fetch(API_URL, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      return await r.json();
    } catch (e) {
      console.error('WolfLive API error:', e);
      return { ok: false, error: 'Ошибка сети' };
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
    var pass = document.getElementById('wlPassInp').value.trim();
    var errBox = document.getElementById('wlErrBox');
    errBox.style.display = 'none';
    var res = await apiCall({ action: 'auth', zhkId: ZHK_ID, password: pass });
    if (res && res.ok) {
      try { localStorage.setItem(SESSION_KEY, JSON.stringify(res)); } catch (e) {}
      renderProjects(res);
    } else {
      errBox.style.display = 'block';
    }
  };

  var targetCam = null;
  var curSmoothCam = null;
  var localUserInteracting = false;
  var lastRemoteTs = 0;
  var lastLocalSig = '';
  var lastAppliedTs = 0;

  function getActiveSceneIdNow() {
    if (window.currentActiveSceneId) return String(window.currentActiveSceneId);
    try {
      if (window.viewer && typeof window.viewer.scene === 'function' && Array.isArray(window.viewer._scenes) && window.APP_DATA && Array.isArray(window.APP_DATA.scenes)) {
        var idx = window.viewer._scenes.indexOf(window.viewer.scene());
        if (idx >= 0 && window.APP_DATA.scenes[idx]) return String(window.APP_DATA.scenes[idx].id);
      }
    } catch (e) {}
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

  function startSmoothCameraLoop() {
    function step() {
      if (window.viewer && typeof window.viewer.stopMovement === 'function') {
        try { window.viewer.stopMovement(); } catch (e) {}
      }
      if (!localUserInteracting && targetCam && window.viewer && typeof window.viewer.view === 'function') {
        var v = window.viewer.view();
        if (v) {
          if (!curSmoothCam) {
            curSmoothCam = { yaw: v.yaw(), pitch: v.pitch(), fov: v.fov() };
          }
          var dYaw = targetCam.yaw - curSmoothCam.yaw;
          while (dYaw > Math.PI) dYaw -= Math.PI * 2;
          while (dYaw < -Math.PI) dYaw += Math.PI * 2;
          var dPitch = targetCam.pitch - curSmoothCam.pitch;
          var dFov = targetCam.fov - curSmoothCam.fov;

          if (Math.abs(dYaw) > 0.0002 || Math.abs(dPitch) > 0.0002 || Math.abs(dFov) > 0.0002) {
            curSmoothCam.yaw += dYaw * 0.25;
            curSmoothCam.pitch += dPitch * 0.25;
            curSmoothCam.fov += dFov * 0.25;
            v.setParameters({ yaw: curSmoothCam.yaw, pitch: curSmoothCam.pitch, fov: curSmoothCam.fov });
            window.viewer._dirty = true;
          }
        }
      } else {
        curSmoothCam = null;
      }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function capturePlayerState(laserCoords) {
    var st = {};
    if (window.viewer && typeof window.viewer.view === 'function') {
      var v = window.viewer.view();
      if (v) {
        st.yaw = Number(v.yaw().toFixed(4));
        st.pitch = Number(v.pitch().toFixed(4));
        st.fov = Number(v.fov().toFixed(4));
      }
      var scId = getActiveSceneIdNow();
      if (scId) st.sceneId = scId;
      var sw = document.getElementById('finish-variant-toggle-btn');
      if (sw) st.repair = Boolean(sw.checked);
      st.mapOpen = isMinimapOpenNow();
    }
    if (laserCoords) st.laser = laserCoords;
    return st;
  }

  function makeSignature(st) {
    return JSON.stringify({
      y: st.yaw, p: st.pitch, f: st.fov,
      s: st.sceneId, r: st.repair, m: st.mapOpen,
      l: st.laser ? st.laser.id : 0
    });
  }

  function applyRemoteState(st) {
    if (!st) return;
    var curSc = getActiveSceneIdNow();
    var targetViewObj = (typeof st.yaw === 'number') ? { yaw: st.yaw, pitch: st.pitch, fov: st.fov || 1.3 } : null;

    if (st.sceneId && st.sceneId !== curSc && typeof window.editorSwitchToScene === 'function') {
      window.editorSwitchToScene(st.sceneId, targetViewObj);
      curSmoothCam = targetViewObj ? Object.assign({}, targetViewObj) : null;
    }

    if (typeof st.repair === 'boolean') {
      setRepairSwitchSilently(st.repair);
      if (targetViewObj) curSmoothCam = Object.assign({}, targetViewObj);
    }

    if (typeof st.mapOpen === 'boolean') {
      setMinimapOpenSilently(st.mapOpen);
    }

    if (targetViewObj && !localUserInteracting) {
      targetCam = targetViewObj;
    }

    if (st.laser && st.laser.id !== lastAppliedTs && window.viewer && typeof window.viewer.view === 'function') {
      lastAppliedTs = st.laser.id;
      var scr = window.viewer.view().coordinatesToScreen({ yaw: st.laser.yaw, pitch: st.laser.pitch });
      if (scr && scr.x != null) showLaserDot(scr.x, scr.y);
    }

    // Обновляем локальную сигнатуру, чтобы принятое состояние не отправилось обратно по кругу
    lastLocalSig = makeSignature(capturePlayerState(null));
  }

  var laserEl = document.createElement('div');
  laserEl.className = 'wl-laser';
  laserEl.style.opacity = '0';
  document.body.appendChild(laserEl);
  var laserHideTimer = null;

  function showLaserDot(x, y) {
    laserEl.style.left = x + 'px';
    laserEl.style.top = y + 'px';
    laserEl.style.opacity = '1';
    clearTimeout(laserHideTimer);
    laserHideTimer = setTimeout(function () { laserEl.style.opacity = '0'; }, 1800);
  }
  var pendingLaser = null;
  var laserModeArmed = false;

  function bindBidirectionalControls() {
    var panoEl = document.getElementById('pano');
    if (panoEl) {
      var downX = 0, downY = 0, downTime = 0;
      panoEl.addEventListener('pointerdown', function (e) {
        localUserInteracting = true;
        targetCam = null;
        downX = e.clientX;
        downY = e.clientY;
        downTime = Date.now();
      }, { passive: true });

      window.addEventListener('pointerup', function (e) {
        if (localUserInteracting) {
          var dist = Math.hypot(e.clientX - downX, e.clientY - downY);
          var dt = Date.now() - downTime;
          // Короткий клик/тап без перетаскивания (или активный режим указки) ставит лазерную точку у обоих
          if ((laserModeArmed || (dist < 6 && dt < 260)) && window.viewer && window.viewer.view()) {
            var coords = window.viewer.view().screenToCoordinates({ x: e.clientX, y: e.clientY });
            if (coords) {
              pendingLaser = { id: Date.now(), yaw: coords.yaw, pitch: coords.pitch };
              showLaserDot(e.clientX, e.clientY);
            }
          }
          setTimeout(function () { localUserInteracting = false; }, 120);
        }
      }, { passive: true });
    }
  }

  async function runSharedSession(code, isHost) {
    var startHint = document.getElementById('start-controls-hint');
    if (startHint) startHint.classList.remove('is-visible');

    var shareUrl = window.location.origin + window.location.pathname + '?online=' + code;
    var bar = document.createElement('div');
    bar.className = 'wl-bar';

    if (isHost) {
      bar.innerHTML =
        '<span>🟢 Эфир · Код: <b>' + code + '</b></span>' +
        '<button type="button" id="wlCopyLinkBtn" style="background:#007bff;color:#fff;">📋 Ссылка клиенту</button>' +
        '<button type="button" id="wlLaserBtn" style="background:#334155;color:#fff;">🔴 Указка</button>' +
        '<button type="button" id="wlStopHostBtn" style="background:#dc2626;color:#fff;">Завершить</button>';
    } else {
      bar.innerHTML =
        '<span>🟢 Совместный просмотр с менеджером</span>' +
        '<button type="button" id="wlLaserBtn" style="background:#334155;color:#fff;">🔴 Указка</button>';
    }
    document.body.appendChild(bar);

    var laserBtn = document.getElementById('wlLaserBtn');
    if (laserBtn) {
      laserBtn.onclick = function () {
        laserModeArmed = !laserModeArmed;
        laserBtn.style.background = laserModeArmed ? '#ef4444' : '#334155';
        laserBtn.textContent = laserModeArmed ? '🔴 Указка ВКЛ' : '🔴 Указка';
      };
    }

    if (isHost) {
      document.getElementById('wlCopyLinkBtn').onclick = function () {
        var b = this;
        if (navigator.clipboard) navigator.clipboard.writeText(shareUrl).catch(function () {});
        b.textContent = '✓ Скопировано';
        setTimeout(function () { b.textContent = '📋 Ссылка клиенту'; }, 1600);
      };
      document.getElementById('wlStopHostBtn').onclick = async function () {
        hostRoom = null;
        try { sessionStorage.removeItem(HOST_ROOM_KEY); } catch (e) {}
        await apiCall({ action: 'stop', code: code });
        bar.remove();
      };
    }

    bindBidirectionalControls();
    startSmoothCameraLoop();

    var prevSc = getActiveSceneIdNow();
    var active = true;

    async function syncLoop() {
      if (!active) return;
      var curSt = capturePlayerState(pendingLaser);
      var hasLaser = Boolean(pendingLaser);
      pendingLaser = null;

      var sig = makeSignature(curSt);
      var payload = { action: 'sync', code: code };

      if (sig !== lastLocalSig || hasLaser) {
        lastLocalSig = sig;
        curSt.stateTs = Date.now();
        if (curSt.sceneId && curSt.sceneId !== prevSc) {
          curSt.sceneChanged = true;
          prevSc = curSt.sceneId;
        }
        payload.state = curSt;
        lastRemoteTs = curSt.stateTs;
      }

      var res = await apiCall(payload);
      if (!res || !res.active) {
        active = false;
        bar.remove();
        if (!isHost) {
          params.delete('online');
          try { window.history.replaceState({}, '', window.location.pathname + (params.toString() ? '?' + params.toString() : '')); } catch (e) {}
        }
        return;
      }

      if (res.stateTs && res.stateTs > lastRemoteTs && res.state) {
        lastRemoteTs = res.stateTs;
        prevSc = res.state.sceneId || prevSc;
        applyRemoteState(res.state);
      }

      if (active) setTimeout(syncLoop, 85);
    }

    syncLoop();
  }

  async function startHostBroadcast(existingCode) {
    if (hostRoom) return;
    var code = existingCode;
    if (!code) {
      var initSt = capturePlayerState(null);
      initSt.stateTs = Date.now();
      var res = await apiCall({ action: 'start', zhkId: ZHK_ID, projectId: window.location.pathname, state: initSt });
      if (!res || !res.ok) return;
      code = res.code;
    }
    hostRoom = code;
    try { sessionStorage.setItem(HOST_ROOM_KEY, code); } catch (e) {}
    runSharedSession(code, true);
  }

  function init() {
    mountWatermarkButton();
    var savedHostRoom = null;
    try { savedHostRoom = sessionStorage.getItem(HOST_ROOM_KEY); } catch (e) {}

    if (joinCode) {
      runSharedSession(joinCode, false);
    } else if (isHostAuto || savedHostRoom) {
      if (isHostAuto) {
        params.delete('host');
        try { window.history.replaceState({}, '', window.location.pathname + (params.toString() ? '?' + params.toString() : '')); } catch (e) {}
      }
      startHostBroadcast(savedHostRoom || null);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
