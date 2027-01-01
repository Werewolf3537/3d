/*!
 * ============================================================================
 * WolfTour Engine — Основная логика виртуального тура
 * © 2026 Wolf Studio (https://wolf-studio.ru) | Кирилл Бахарев. Все права защищены.
 *
 * ВНИМАНИЕ: Данный программный код является интеллектуальной собственностью
 * правообладателя. Запрещено копировать, модифицировать, распространять,
 * декомпилировать или размещать данный код и его части на любых сайтах
 * и серверах без предварительного письменного согласия автора.
 * Незаконное использование преследуется по закону (ст. 1259, 1301 ГК РФ).
 * ============================================================================
 */
'use strict';

(function() {
  var COPYRIGHT_NOTICE = '© 2026 Wolf Studio (https://wolf-studio.ru) | Кирилл Бахарев. Все права защищены. Использование, копирование и размещение кода на сторонних сайтах без письменного согласия правообладателя запрещены.';
  try {
    Object.defineProperty(window, 'WOLFTOUR_COPYRIGHT', {
      value: COPYRIGHT_NOTICE,
      writable: false,
      configurable: false
    });
    if (typeof console !== 'undefined' && console.log) {
      console.log(
        '%c WolfTour Engine %c ' + COPYRIGHT_NOTICE,
        'background:#007bff;color:#fff;font-weight:bold;padding:3px 6px;border-radius:3px;',
        'color:#9aa5b1;padding:3px 0;'
      );
    }
  } catch (e) {}

  var WolfTour = window.WolfTour;
  var data = window.APP_DATA;

  // =========================================================================
  // ГЛАВНЫЕ НАСТРОЙКИ ПРОЕКТА
  // =========================================================================
  var ENABLE_REPAIR_SWITCH = true; // true = сравнение отделки включено, false = полностью скрыто
  var REPAIR_COMPARE_MODE = "switch"; // "slider" = шторка До/После на экране, "switch" = iOS-тумблер
  var ENABLE_SWITCH_HINT = true;   // true = показывать подсказку под iOS-тумблером, false = скрыть
  var ENABLE_MINIMAP = true;
  var ENABLE_DOLLHOUSE = false;            // true = 3D-план сверху (кукольный домик) включен
  var START_WITH_DOLLHOUSE = false;        // true = открывать тур сразу с 3D-плана сверху
  var DOLLHOUSE_SHOW_POINTS = false;       // true = показывать синие точки на 3D-плане, false = только названия комнат
  var MINIMAP_BTN_TEXT = "";               // Свой текст кнопки планировки (если пусто: "2D-план" при 3D-плане или "Планировка")
  var DOLLHOUSE_BTN_TEXT = "3D-план";      // Текст кнопки 3D-плана
  var ENABLE_AUDIO_GUIDE = false;          // true = кнопка АвтоГида включена, false = скрыта
  var AUDIO_GUIDE_CIRCLE_SEC = 10;         // Время полного оборота 360° по горизонтали (в секундах)
  var AUDIO_GUIDE_SCENE_PAUSE_SEC = 0;   // Пауза между сценами (в секундах)
  var ENABLE_MINIMAP_HINT = true;  // true = показывать подсказку над кнопкой «Планировка», false = скрыть
  var MINIMAP_OPEN_DESKTOP = false; // true = планировка сразу открыта на ПК, false = свёрнута
  var MINIMAP_OPEN_MOBILE = false;  // true = планировка сразу открыта на мобильных, false = свёрнута
  var ENABLE_FULLSCREEN = true;     // true = кнопка полного экрана авто-включается в iframe, false = всегда скрыта
  var ENABLE_GYROSCOPE = true;     // true = кнопка гироскопа включена на мобильных, false = скрыта
  var ENABLE_DEMO_WATERMARK = false; // true = тестовая сетка поверх панорамы (для демо заказчику)
  var ENABLE_START_HINT = true;     // true = показывать стартовую подсказку управления, false = скрыть
  var ENABLE_TV_AUTOSHOW = true;       // true = автообзор и переход по турам после простоя
  var TV_AUTOSHOW_MODE = "human";      // "human" = имитация человека, "circle" = классический круг 360°
  var TV_IDLE_SECONDS = 20;            // Через сколько секунд бездействия запускать автопросмотр
  var TV_ROTATION_SECONDS = 80;        // Время полного оборота 360° (для режима circle)
  var TV_HUMAN_SCENE_SECONDS = 10;     // Сколько секунд бот осматривает одну точку в режиме человека
  var TV_PAUSE_MIN_SEC = 0.6;          // Минимальная пауза между поворотами (сек)
  var TV_PAUSE_MAX_SEC = 1;            // Максимальная пауза между поворотами (сек)
  var TV_SHOW_CURSOR = true;           // true = показывать виртуальный курсор Windows
  var TV_BEFORE_SECONDS = 5;           // Сколько секунд показывать ДО ремонта в каждой комнате (0 = не переключать)
  var TV_SLIDER_AFTER_PERCENT = 20;    // Позиция шторки от левого края в % (20 = 80% ремонта ПОСЛЕ)
  var TV_SWITCH_TO_NEXT_TOUR = true;   // true = перейти по ссылке из меню после осмотра, false = крутить заново
  var TV_HIDE_HOTSPOTS = true;         // true = скрывать хотспоты в режиме circle
  var SMART_SCROLL = true;          // true = умный скролл в iframe (зум после клика или с Ctrl)
  var START_WITH_REPAIR = false;    // true = старт с ремонтом (_REPAIR), false = без ремонта
  var START_SCENE_INDEX = 2;        // Индекс стартовой сцены (нумерация с 0)
  var KEEP_VIEW_ANGLE = true;       // true = смотреть по ходу движения, false = стартовый ракурс сцены (initialViewParameters)
  var APARTMENT_TITLE = "1-КОМНАТНАЯ | 39м²";
  var TILES_URL = "https://storage.yandexcloud.net/3d-zhk-mayakovsky/tip1-1k39/tiles";          // Путь к тайлам: "tiles" или ссылка на Яндекс Облако (без слеша на конце)
  var CAMERA_DRAG_SPEED = 0.65;     // Скорость вращения камеры (0.3 - плавно, 1.0 - стандарт)
  var CAMERA_INERTIA = 4.5;         // Затухание инерции (2.0 - длинный докат, 8.0 - быстрая остановка)
  var RADAR_ANGLE_OFFSET = 180;     // Базовый угол поворота луча радара (0 - 360 градусов)
  var ONLINE_ZHK_ID = "mayakovsky";           // Код ЖК для онлайн-показа (если пусто — функция отключена)
  var ONLINE_SHOW_URL = "https://functions.yandexcloud.net/d4e33sb9b1c6d8derego";         // URL облачной функции онлайн-показа в Yandex Cloud
  var ONLINE_HOST_KEY = "";         // Секретный ключ после ?host= для запуска ведущего
  // =========================================================================

  var extCfg = (data && data.config) ? data.config : {};
  if (typeof extCfg.enableRepairSwitch === 'boolean') ENABLE_REPAIR_SWITCH = extCfg.enableRepairSwitch;
  if (typeof extCfg.repairCompareMode === 'string') REPAIR_COMPARE_MODE = extCfg.repairCompareMode;
  if (typeof extCfg.enableSwitchHint === 'boolean') ENABLE_SWITCH_HINT = extCfg.enableSwitchHint;
  if (typeof extCfg.enableMinimap === 'boolean') ENABLE_MINIMAP = extCfg.enableMinimap;
  if (typeof extCfg.enableDollhouse === 'boolean') ENABLE_DOLLHOUSE = extCfg.enableDollhouse;
  if (typeof extCfg.startWithDollhouse === 'boolean') START_WITH_DOLLHOUSE = extCfg.startWithDollhouse;
  if (typeof extCfg.dollhouseShowPoints === 'boolean') DOLLHOUSE_SHOW_POINTS = extCfg.dollhouseShowPoints;
  if (typeof extCfg.minimapBtnText === 'string') MINIMAP_BTN_TEXT = extCfg.minimapBtnText;
  if (typeof extCfg.dollhouseBtnText === 'string' && extCfg.dollhouseBtnText.trim()) DOLLHOUSE_BTN_TEXT = extCfg.dollhouseBtnText.trim();
  if (typeof extCfg.enableMinimapHint === 'boolean') ENABLE_MINIMAP_HINT = extCfg.enableMinimapHint;
  if (typeof extCfg.minimapOpenDesktop === 'boolean') MINIMAP_OPEN_DESKTOP = extCfg.minimapOpenDesktop;
  if (typeof extCfg.minimapOpenMobile === 'boolean') MINIMAP_OPEN_MOBILE = extCfg.minimapOpenMobile;
  if (typeof extCfg.enableAudioGuide === 'boolean') ENABLE_AUDIO_GUIDE = extCfg.enableAudioGuide;
  if (typeof extCfg.audioGuideCircleSec === 'number') AUDIO_GUIDE_CIRCLE_SEC = extCfg.audioGuideCircleSec;
  if (typeof extCfg.audioGuideScenePauseSec === 'number') AUDIO_GUIDE_SCENE_PAUSE_SEC = extCfg.audioGuideScenePauseSec;
  if (typeof extCfg.enableFullscreen === 'boolean') ENABLE_FULLSCREEN = extCfg.enableFullscreen;
  if (typeof extCfg.enableGyroscope === 'boolean') ENABLE_GYROSCOPE = extCfg.enableGyroscope;
  if (typeof extCfg.enableDemoWatermark === 'boolean') ENABLE_DEMO_WATERMARK = extCfg.enableDemoWatermark;
  if (typeof extCfg.enableStartHint === 'boolean') ENABLE_START_HINT = extCfg.enableStartHint;
  if (typeof extCfg.enableTvAutoshow === 'boolean') ENABLE_TV_AUTOSHOW = extCfg.enableTvAutoshow;
  if (typeof extCfg.tvAutoshowMode === 'string') TV_AUTOSHOW_MODE = extCfg.tvAutoshowMode;
  if (typeof extCfg.tvIdleSeconds === 'number') TV_IDLE_SECONDS = extCfg.tvIdleSeconds;
  if (typeof extCfg.tvRotationSeconds === 'number') TV_ROTATION_SECONDS = extCfg.tvRotationSeconds;
  if (typeof extCfg.tvHumanSceneSeconds === 'number') TV_HUMAN_SCENE_SECONDS = extCfg.tvHumanSceneSeconds;
  if (typeof extCfg.tvPauseMinSec === 'number') TV_PAUSE_MIN_SEC = extCfg.tvPauseMinSec;
  if (typeof extCfg.tvPauseMaxSec === 'number') TV_PAUSE_MAX_SEC = extCfg.tvPauseMaxSec;
  if (typeof extCfg.tvShowCursor === 'boolean') TV_SHOW_CURSOR = extCfg.tvShowCursor;
  if (typeof extCfg.tvBeforeSeconds === 'number') TV_BEFORE_SECONDS = extCfg.tvBeforeSeconds;
  if (typeof extCfg.tvSliderAfterPercent === 'number') TV_SLIDER_AFTER_PERCENT = extCfg.tvSliderAfterPercent;
  if (typeof extCfg.tvSwitchToNextTour === 'boolean') TV_SWITCH_TO_NEXT_TOUR = extCfg.tvSwitchToNextTour;
  if (typeof extCfg.tvHideHotspots === 'boolean') TV_HIDE_HOTSPOTS = extCfg.tvHideHotspots;
  if (typeof extCfg.startWithRepair === 'boolean') START_WITH_REPAIR = extCfg.startWithRepair;
  if (typeof extCfg.startSceneIndex === 'number') START_SCENE_INDEX = extCfg.startSceneIndex;
  if (typeof extCfg.keepViewAngle === 'boolean') KEEP_VIEW_ANGLE = extCfg.keepViewAngle;
  if (typeof extCfg.apartmentTitle === 'string' && extCfg.apartmentTitle) APARTMENT_TITLE = extCfg.apartmentTitle;
  if (typeof extCfg.tilesUrl === 'string' && extCfg.tilesUrl) TILES_URL = extCfg.tilesUrl;
  if (typeof extCfg.cameraDragSpeed === 'number') CAMERA_DRAG_SPEED = extCfg.cameraDragSpeed;
  if (typeof extCfg.cameraInertia === 'number') CAMERA_INERTIA = extCfg.cameraInertia;
  if (typeof extCfg.radarAngleOffset === 'number') RADAR_ANGLE_OFFSET = extCfg.radarAngleOffset;
  if (typeof extCfg.onlineZhkId === 'string') ONLINE_ZHK_ID = extCfg.onlineZhkId.trim();
  if (typeof extCfg.onlineShowUrl === 'string') ONLINE_SHOW_URL = extCfg.onlineShowUrl.trim();
  if (typeof extCfg.onlineHostKey === 'string') ONLINE_HOST_KEY = extCfg.onlineHostKey.trim();
  window.WOLF_ONLINE_CFG = { zhkId: ONLINE_ZHK_ID, apiUrl: ONLINE_SHOW_URL, hostKey: ONLINE_HOST_KEY };

  var isWhiteStyle = Boolean(START_WITH_REPAIR);

  // Элементы DOM
  var panoElement = document.querySelector('#pano');
  var sceneNameElement = document.querySelector('#titleBar .sceneName');
  var sceneListElement = document.querySelector('#sceneList');
  var sceneListToggleElement = document.querySelector('#sceneListToggle');

  // Определение десктопа или мобильного устройства
  if (window.matchMedia) {
    var setMode = function() {
      if (mql.matches) {
        document.body.classList.remove('desktop');
        document.body.classList.add('mobile');
      } else {
        document.body.classList.remove('mobile');
        document.body.classList.add('desktop');
      }
    };
    var mql = matchMedia("(max-width: 500px), (max-height: 500px)");
    setMode();
    if (mql.addEventListener) {
      mql.addEventListener('change', setMode);
    } else if (mql.addListener) {
      mql.addListener(setMode);
    }
  } else {
    document.body.classList.add('desktop');
  }

  // Определение сенсорного экрана
  document.body.classList.add('no-touch');
  window.addEventListener('touchstart', function onFirstTouch() {
    document.body.classList.remove('no-touch');
    document.body.classList.add('touch');
    window.removeEventListener('touchstart', onFirstTouch);
  });

  // Определение запуска внутри iframe и инициализация вьюера WolfTour
  var isInIframe = false;
  try { isInIframe = window.self !== window.top; } catch (e) { isInIframe = true; }
  if (window.location.search.indexOf('uiPreview=1') !== -1 || window.location.search.indexOf('mobileSim=1') !== -1) {
    isInIframe = false;
  }
  var isDomclickMode = document.documentElement.classList.contains('domclick-clean') ||
    /[?&](?:clean(?:=1)?|domclick(?:=1)?|=domclick)(?:&|$)/i.test(window.location.search);
  if (isDomclickMode) {
    document.documentElement.classList.add('domclick-clean');
    document.body.classList.add('domclick-mode');
    if (sceneListElement) sceneListElement.remove();
    if (sceneListToggleElement) sceneListToggleElement.remove();
    document.querySelectorAll('.custom-zhk-top-round, .custom-wolf-watermark-bottom, #wolf-watermark-card, #quest-win-modal, a[href^="http"]').forEach(function(el) {
      el.remove();
    });
  }
  var useSmartScroll = SMART_SCROLL && isInIframe;

  var viewer = new WolfTour.Viewer(panoElement, {
    controls: {
      mouseViewMode: data.settings.mouseViewMode,
      dragSpeed: CAMERA_DRAG_SPEED,
      inertiaDamping: CAMERA_INERTIA,
      scrollLocked: useSmartScroll
    }
  });
  window.viewer = viewer;
  window.editorSwitchToScene = function(id, targetView) {
    var sc = findSceneById(id);
    if (!sc) return;
    if (targetView && sc.scene && typeof sc.scene.view === 'function' && sc.scene.view()) {
      sc.scene.view().setParameters(targetView);
    }
    switchScene(sc, Boolean(targetView));
  };

  // Умный скролл в iframe и защита от прокрутки страницы при тач-жестах
  if (useSmartScroll) {
    var scrollHintEl = document.getElementById('iframe-scroll-hint');
    var scrollHintTimer = null;
    viewer.addEventListener('scrollBlocked', function() {
      if (!scrollHintEl) return;
      scrollHintEl.classList.add('is-visible');
      clearTimeout(scrollHintTimer);
      scrollHintTimer = setTimeout(function() {
        scrollHintEl.classList.remove('is-visible');
      }, 1800);
    });
    var unlockScroll = function() {
      viewer.setScrollLocked(false);
      if (scrollHintEl) scrollHintEl.classList.remove('is-visible');
    };
    panoElement.addEventListener('pointerdown', unlockScroll);
    window.addEventListener('blur', function() {
      viewer.setScrollLocked(true);
    });
  }
  var historyGuardArmed = false;

  var armHistoryGuard = function() {
    if (historyGuardArmed || isInIframe || !window.history || !window.history.pushState) return;
    historyGuardArmed = true;
    try {
      window.history.pushState({ wolftourGuard: true }, '', window.location.href);
      window.addEventListener('popstate', function() {
        window.history.pushState({ wolftourGuard: true }, '', window.location.href);
      });
    } catch (e) {}
  };

  window.addEventListener('touchstart', function(e) {
    armHistoryGuard();
    // Не вызываем preventDefault() в touchstart — в Chrome на iOS это передаёт свайп браузеру
  }, { passive: true, capture: true });

  window.addEventListener('touchmove', function(e) {
    if (e.target && (e.target.closest('#sceneList') || e.target.closest('.wl-chat-msgs') || e.target.closest('.wl-proj-list'))) {
      return;
    }
    if (e.cancelable) e.preventDefault();
  }, { passive: false, capture: true });


  // Создание сцен (preview.jpg грузится сразу только для стартовой сцены, остальные — в фоне)
  var activeTilesBase = (data && data.tilesUrl) ? data.tilesUrl : TILES_URL;
  var mediaVerTail = (data && data.mediaVersion) ? ('?v=' + encodeURIComponent(data.mediaVersion)) : '';
  var scenes = data.scenes.map(function(sceneData, idx) {
    var urlPrefix = activeTilesBase.replace(/\/+$/, '');
    var ext = (data.settings && data.settings.tileFormat) ? data.settings.tileFormat : "jpg";
    var source = WolfTour.ImageUrlSource.fromString(
      urlPrefix + "/" + sceneData.id + "/{z}/{f}/{y}/{x}." + ext + mediaVerTail,
      { cubeMapPreviewUrl: urlPrefix + "/" + sceneData.id + "/preview." + ext + mediaVerTail }
    );

    var geometry = new WolfTour.CubeGeometry(sceneData.levels);

    var limiter = WolfTour.RectilinearView.limit.traditional(
      sceneData.faceSize * 2,
      125 * Math.PI / 180,
      140 * Math.PI / 180
    );

    var view = new WolfTour.RectilinearView(sceneData.initialViewParameters, limiter);

    var isInitial = (idx === START_SCENE_INDEX) || (idx === 0 && !data.scenes[START_SCENE_INDEX]);
    var scene = viewer.createScene({
      source: source,
      geometry: geometry,
      view: view,
      pinFirstLevel: isInitial
    });

    if (!isInitial) {
      setTimeout(function() {
        var z0 = geometry.levelTiles(0);
        for (var k = 0; k < z0.length; k++) viewer._texMgr.get(scene._uid, source, z0[k]);
      }, 1500 + idx * 250);
    }

    // Создание стрелок перехода
    if (sceneData.linkHotspots) {
      sceneData.linkHotspots.forEach(function(hotspot) {
        var element = createLinkHotspotElement(hotspot);
        scene.hotspotContainer().createHotspot(element, { yaw: hotspot.yaw, pitch: hotspot.pitch });
      });
    }

    // Создание информационных значков
    if (sceneData.infoHotspots) {
      sceneData.infoHotspots.forEach(function(infoSpot) {
        var infoEl = createInfoHotspotElement(infoSpot);
        scene.hotspotContainer().createHotspot(infoEl, { yaw: infoSpot.yaw, pitch: infoSpot.pitch });
      });
    }

    return {
      data: sceneData,
      scene: scene,
      view: view
    };
  });
  // Предзагрузка z=1 только при наведении мыши на ПК (не нагружает iOS и память)
  var hoverPrefetched = {};
  function prefetchOnHover(e, targetId) {
    if (e && e.pointerType && e.pointerType !== 'mouse') return;
    if (document.body.classList.contains('mobile')) return;
    var wrap = findSceneById(targetId);
    if (!wrap) return;
    var targetWrap = isSliderModeActive ? getScenePair(wrap).base : resolveSceneVariant(wrap);
    if (!targetWrap || !targetWrap.scene || typeof targetWrap.scene.prefetchLevel !== 'function') return;
    if (hoverPrefetched[targetWrap.data.id]) return;
    hoverPrefetched[targetWrap.data.id] = true;
    targetWrap.scene.prefetchLevel(1);
  }

  // Меню списка квартир (с сохранением промо-параметра ?... при переходе между квартирами)
  if (sceneListToggleElement && sceneListElement) {
    sceneListToggleElement.addEventListener('click', function() {
      sceneListElement.classList.toggle('enabled');
      sceneListToggleElement.classList.toggle('enabled');
    });
    var urlParamsMenu = new URLSearchParams(window.location.search);
    var keepParams = new URLSearchParams();
    if (urlParamsMenu.get('promo')) keepParams.set('promo', urlParamsMenu.get('promo'));
    if (urlParamsMenu.get('online')) keepParams.set('online', urlParamsMenu.get('online'));
    var menuSearchTail = keepParams.toString();
    if (menuSearchTail) {
      sceneListElement.querySelectorAll('.scenes a[href]').forEach(function(linkEl) {
        var rawHref = linkEl.getAttribute('href');
        if (!rawHref || rawHref.indexOf('javascript:') === 0) return;
        linkEl.setAttribute('href', rawHref + (rawHref.indexOf('?') === -1 ? '?' : '&') + menuSearchTail);
      });
    }
  }

  function hideSceneList() {
    if (sceneListElement) sceneListElement.classList.remove('enabled');
    if (sceneListToggleElement) sceneListToggleElement.classList.remove('enabled');
  }

  // Поиск парной сцены (с ремонтом или без)
  function resolveSceneVariant(scene) {
    if (!scene) return scene;

    var currentName = scene.data.name;
    var targetName = null;

    if (isWhiteStyle && !currentName.endsWith('_REPAIR')) {
      targetName = currentName + '_REPAIR';
    } else if (!isWhiteStyle && currentName.endsWith('_REPAIR')) {
      targetName = currentName.replace('_REPAIR', '');
    }

    if (targetName) {
      for (var i = 0; i < scenes.length; i++) {
        if (scenes[i].data.name === targetName) {
          return scenes[i];
        }
      }
    }

    return scene;
  }

  // Поиск пары сцен (базовая + _REPAIR) по имени
  function getScenePair(scene) {
    if (!scene) return { base: null, repair: null };
    var baseName = scene.data.name.replace('_REPAIR', '');
    var baseSc = null, repairSc = null;
    for (var i = 0; i < scenes.length; i++) {
      if (scenes[i].data.name === baseName) baseSc = scenes[i];
      if (scenes[i].data.name === baseName + '_REPAIR') repairSc = scenes[i];
    }
    return { base: baseSc || scene, repair: repairSc };
  }

  var isSliderModeActive = Boolean(ENABLE_REPAIR_SWITCH && REPAIR_COMPARE_MODE === 'slider');
  var currentSplitRatio = 0.5;

  // Переключение сцен
  function switchScene(scene, keepViewAngle) {
    if (!scene) return;

    var pair = getScenePair(scene);
    var finalScene = isSliderModeActive ? pair.base : resolveSceneVariant(scene);
    var compareTarget = (isSliderModeActive && pair.repair && pair.repair !== finalScene) ? pair.repair : null;
    var currentView = viewer.view();

    if (keepViewAngle && currentView && finalScene.view) {
      finalScene.view.setParameters({
        yaw: currentView.yaw(),
        pitch: currentView.pitch(),
        fov: currentView.fov()
      });
    } else if (!keepViewAngle && finalScene.data && finalScene.data.initialViewParameters && finalScene.view) {
      finalScene.view.setParameters(finalScene.data.initialViewParameters);
    }

    window.currentActiveSceneId = finalScene && finalScene.data ? finalScene.data.id : null;
    finalScene.scene.switchTo();
    if (viewer.setCompareScene) {
      viewer.setCompareScene(compareTarget ? compareTarget.scene : null, currentSplitRatio);
    }
    syncRadarAngle(finalScene.view);

    if (sceneNameElement) {
      sceneNameElement.textContent = APARTMENT_TITLE;
    }

    syncMiniMapForScene(finalScene.data, true);
  }

  // Система этажей и умного перетаскивания мини-карты
  var pointsContainer = document.getElementById('mini-map-points');
  var floorsBarEl = document.getElementById('mini-map-floors');
  var mapViewportEl = document.getElementById('mini-map-viewport');
  var mapInnerEl = document.getElementById('mini-map-inner');
  var mapPanX = 0, mapPanY = 0;

  var floorsList = (Array.isArray(data.floors) && data.floors.length)
    ? data.floors
    : [{ id: '1', name: '1 этаж', image: 'img/plan.jpg' }];
  var activeFloorId = floorsList.at(0).id;
  var currentActiveSceneData = null;

  function centerMapOnActivePoint() {
    updateMapPannableState();
    if (!mapViewportEl || !mapInnerEl || !mapInnerEl.classList.contains('is-pannable')) return;
    if (!currentActiveSceneData || !currentActiveSceneData.mapCoords) return;
    var pctX = parseFloat(currentActiveSceneData.mapCoords.left) / 100;
    var pctY = parseFloat(currentActiveSceneData.mapCoords.top) / 100;
    if (isNaN(pctX) || isNaN(pctY)) return;
    var targetX = (mapViewportEl.clientWidth * 0.5) - (mapInnerEl.offsetWidth * pctX);
    var targetY = (mapViewportEl.clientHeight * 0.5) - (mapInnerEl.offsetHeight * pctY);
    var minX = Math.min(0, mapViewportEl.clientWidth - mapInnerEl.offsetWidth);
    var minY = Math.min(0, mapViewportEl.clientHeight - mapInnerEl.offsetHeight);
    mapPanX = Math.max(minX, Math.min(0, targetX));
    mapPanY = Math.max(minY, Math.min(0, targetY));
    mapInnerEl.style.transform = 'translate3d(' + mapPanX + 'px, ' + mapPanY + 'px, 0px)';
  }

  function resetMapPan() {
    mapPanX = 0;
    mapPanY = 0;
    if (mapInnerEl) mapInnerEl.style.transform = 'translate3d(0px, 0px, 0px)';
    centerMapOnActivePoint();
  }

  function updateMapPannableState() {
    if (!mapViewportEl || !mapInnerEl) return;
    var overflowX = mapInnerEl.offsetWidth - mapViewportEl.clientWidth;
    var overflowY = mapInnerEl.offsetHeight - mapViewportEl.clientHeight;
    var canPan = overflowX > 2 || overflowY > 2;
    mapInnerEl.classList.toggle('is-pannable', canPan);
    if (!canPan && (mapPanX !== 0 || mapPanY !== 0)) {
      mapPanX = 0;
      mapPanY = 0;
      mapInnerEl.style.transform = 'translate3d(0px, 0px, 0px)';
    }
  }

  if (mapViewportEl && mapInnerEl) {
    var isPanningMap = false, panStartX = 0, panStartY = 0, panMoved = false;
    mapInnerEl.addEventListener('pointerdown', function(e) {
      if (!mapInnerEl.classList.contains('is-pannable')) return;
      if (e.target && e.target.closest('.map-nav-point')) return;
      isPanningMap = true;
      panMoved = false;
      panStartX = e.clientX - mapPanX;
      panStartY = e.clientY - mapPanY;
      mapInnerEl.classList.add('is-panning');
      mapInnerEl.setPointerCapture(e.pointerId);
    });
    mapInnerEl.addEventListener('pointermove', function(e) {
      if (!isPanningMap) return;
      var nx = e.clientX - panStartX;
      var ny = e.clientY - panStartY;
      if (Math.abs(nx - mapPanX) > 3 || Math.abs(ny - mapPanY) > 3) panMoved = true;
      var minX = Math.min(0, mapViewportEl.clientWidth - mapInnerEl.offsetWidth);
      var minY = Math.min(0, mapViewportEl.clientHeight - mapInnerEl.offsetHeight);
      mapPanX = Math.max(minX, Math.min(0, nx));
      mapPanY = Math.max(minY, Math.min(0, ny));
      mapInnerEl.style.transform = 'translate3d(' + mapPanX + 'px, ' + mapPanY + 'px, 0px)';
    });
    var stopMapPan = function() {
      if (!isPanningMap) return;
      isPanningMap = false;
      mapInnerEl.classList.remove('is-panning');
    };
    mapInnerEl.addEventListener('pointerup', stopMapPan);
    mapInnerEl.addEventListener('pointercancel', stopMapPan);
    window.addEventListener('resize', updateMapPannableState);
  }
  window._syncMiniMapPannable = updateMapPannableState;

  function getFloorPlanBase(floorObj) {
    var rawImg = (floorObj && floorObj.image) ? floorObj.image : 'img/plan.jpg';
    var clean = rawImg.replace(/^img\//i, '').replace(/\.(jpg|jpeg|png|webp)$/i, '');
    var showRep = isSliderModeActive ? (currentSplitRatio <= 0.5) : isWhiteStyle;
    return showRep ? (clean + '_REPAIR') : clean;
  }

  function renderFloorPoints(floorId) {
    if (!pointsContainer || !data.scenes) return;
    pointsContainer.innerHTML = '';
    data.scenes.forEach(function(sceneData) {
      if (sceneData.name && sceneData.name.endsWith('_REPAIR')) return;
      var scFloor = (sceneData.mapCoords && sceneData.mapCoords.floorId) ? String(sceneData.mapCoords.floorId) : floorsList.at(0).id;
      if (scFloor !== String(floorId)) return;

      if (sceneData.mapCoords && sceneData.mapCoords.left && sceneData.mapCoords.top) {
        var pointEl = document.createElement('div');
        pointEl.classList.add('map-nav-point');
        pointEl.setAttribute('data-scene-id', sceneData.id);
        pointEl.style.left = sceneData.mapCoords.left;
        pointEl.style.top = sceneData.mapCoords.top;
        pointEl.addEventListener('pointerenter', function(event) { prefetchOnHover(event, sceneData.id); });

        pointEl.addEventListener('click', function(event) {
          event.stopPropagation();
          var targetScene = findSceneById(sceneData.id);
          if (targetScene) {
            switchScene(targetScene, KEEP_VIEW_ANGLE);
            if (document.body.classList.contains('mobile')) {
              var mapWrap = document.getElementById('mini-map-wrapper');
              var mapBtn = document.getElementById('mini-map-toggle-btn');
              var dhBtnMob = document.getElementById('dollhouse-open-btn');
              if (mapWrap) mapWrap.classList.remove('active-state');
              if (mapBtn) mapBtn.classList.remove('hidden-state');
              if (dhBtnMob && hasDollhouseFeature && (!dhOverlay || dhOverlay.classList.contains('is-hidden'))) {
                dhBtnMob.classList.remove('hidden-state');
              }
            }
          }
        });

        pointsContainer.appendChild(pointEl);
      }
    });
  }

  function selectMapFloor(floorId, animateDot) {
    activeFloorId = String(floorId);
    var floorObj = floorsList.find(function(f) { return String(f.id) === activeFloorId; }) || floorsList.at(0);
    if (floorsBarEl) {
      if (floorsList.length > 1) {
        floorsBarEl.classList.remove('is-hidden');
        floorsBarEl.innerHTML = '';
        floorsList.forEach(function(fl) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'map-floor-btn' + (String(fl.id) === activeFloorId ? ' is-active' : '');
          b.textContent = fl.name || (fl.id + ' этаж');
          b.addEventListener('click', function(e) {
            e.stopPropagation();
            selectMapFloor(fl.id, false);
          });
          floorsBarEl.appendChild(b);
        });
      } else {
        floorsBarEl.classList.add('is-hidden');
      }
    }
    if (typeof setMiniMapPlan === 'function') {
      setMiniMapPlan(getFloorPlanBase(floorObj));
    }
    renderFloorPoints(activeFloorId);
    resetMapPan();

    var mapDot = document.getElementById('mini-map-dot');
    if (mapDot && currentActiveSceneData && currentActiveSceneData.mapCoords) {
      var dotFloor = currentActiveSceneData.mapCoords.floorId ? String(currentActiveSceneData.mapCoords.floorId) : floorsList.at(0).id;
      if (dotFloor !== activeFloorId) {
        mapDot.style.display = 'none';
      } else {
        mapDot.style.display = 'block';
        if (animateDot) {
          clearTimeout(mapDot._moveTimer);
          clearTimeout(mapDot._showTimer);
          mapDot.classList.add('switching');
          mapDot._moveTimer = setTimeout(function() {
            mapDot.style.left = currentActiveSceneData.mapCoords.left;
            mapDot.style.top = currentActiveSceneData.mapCoords.top;
          }, 150);
          mapDot._showTimer = setTimeout(function() {
            mapDot.classList.remove('switching');
          }, 300);
        } else {
          mapDot.style.left = currentActiveSceneData.mapCoords.left;
          mapDot.style.top = currentActiveSceneData.mapCoords.top;
        }
      }
    }
  }

  function syncMiniMapForScene(scData, animateDot) {
    currentActiveSceneData = scData;
    var targetFloor = (scData && scData.mapCoords && scData.mapCoords.floorId)
      ? String(scData.mapCoords.floorId)
      : floorsList.at(0).id;
    selectMapFloor(targetFloor, animateDot);
  }

  // Создание элемента стрелки перехода
  function createLinkHotspotElement(hotspot) {
    var wrapper = document.createElement('div');
    wrapper.classList.add('hotspot', 'link-hotspot');

    var icon = document.createElement('img');
    icon.src = 'img/link.png';
    icon.classList.add('link-hotspot-icon');
    icon.style.transform = 'rotate(' + hotspot.rotation + 'rad)';

    wrapper.addEventListener('pointerenter', function(event) { prefetchOnHover(event, hotspot.target); });
    wrapper.addEventListener('click', function() {
      switchScene(findSceneById(hotspot.target), KEEP_VIEW_ANGLE);
    });

    stopTouchAndScrollEventPropagation(wrapper);
    wrapper.appendChild(icon);

    return wrapper;
  }

  // Создание элемента информационного значка
  function createInfoHotspotElement(spot) {
    if (isDomclickMode && (spot.openMode === 'link' || spot.url)) {
      var dummy = document.createElement('div');
      dummy.style.display = 'none';
      return dummy;
    }
    var wrapper = document.createElement('div');
    wrapper.classList.add('hotspot', 'info-hotspot');

    var icon = document.createElement('img');
    icon.src = spot.icon || 'img/info.png';
    icon.alt = spot.title || 'Информация';
    icon.classList.add('info-hotspot-icon');
    wrapper.appendChild(icon);

    if (spot.openMode === 'link') {
      if (spot.title) {
        var tag = document.createElement('div');
        tag.classList.add('info-hotspot-tag');
        tag.textContent = spot.title;
        wrapper.appendChild(tag);
      }
      wrapper.addEventListener('click', function(e) {
        e.stopPropagation();
        if (spot.url) window.open(spot.url, '_blank', 'noopener,noreferrer');
      });
    } else {
      var card = document.createElement('div');
      card.classList.add('info-hotspot-card');

      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.classList.add('info-hotspot-close');
      closeBtn.innerHTML = '&times;';
      closeBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        wrapper.classList.remove('is-open');
      });
      card.appendChild(closeBtn);

      if (spot.title) {
        var titleEl = document.createElement('div');
        titleEl.classList.add('info-hotspot-title');
        titleEl.textContent = spot.title;
        card.appendChild(titleEl);
      }
      if (spot.text) {
        var textEl = document.createElement('div');
        textEl.classList.add('info-hotspot-text');
        textEl.textContent = spot.text;
        card.appendChild(textEl);
      }
      if (spot.url) {
        var linkEl = document.createElement('a');
        linkEl.href = spot.url;
        linkEl.target = '_blank';
        linkEl.rel = 'noopener noreferrer';
        linkEl.classList.add('info-hotspot-btn');
        linkEl.textContent = spot.linkText || 'Подробнее';
        card.appendChild(linkEl);
      }

      wrapper.appendChild(card);

      icon.addEventListener('click', function(e) {
        e.stopPropagation();
        var wasOpen = wrapper.classList.contains('is-open');
        document.querySelectorAll('.info-hotspot.is-open').forEach(function(el) {
          el.classList.remove('is-open');
        });
        if (!wasOpen) wrapper.classList.add('is-open');
      });
    }

    stopTouchAndScrollEventPropagation(wrapper);
    return wrapper;
  }

  function stopTouchAndScrollEventPropagation(element) {
    var eventList = ['touchstart', 'touchmove', 'touchend', 'touchcancel', 'wheel', 'mousewheel'];
    for (var i = 0; i < eventList.length; i++) {
      element.addEventListener(eventList[i], function(event) {
        event.stopPropagation();
      }, { passive: true });
    }
  }

  function findSceneById(id) {
    for (var i = 0; i < scenes.length; i++) {
      if (scenes[i].data.id === id) {
        return scenes[i];
      }
    }
    return null;
  }
  // Запуск стартовой сцены с проверкой границ массива
  var baseStartScene = scenes[START_SCENE_INDEX] || scenes[0];
  var startPair = getScenePair(baseStartScene);
  var startScene = isSliderModeActive ? startPair.base : resolveSceneVariant(baseStartScene);

  if (startScene) {
    window.currentActiveSceneId = startScene.data ? startScene.data.id : null;
    startScene.scene.switchTo();
    if (isSliderModeActive && startPair.repair && startPair.repair !== startScene && viewer.setCompareScene) {
      viewer.setCompareScene(startPair.repair.scene, currentSplitRatio);
    }
    if (sceneNameElement) {
      sceneNameElement.textContent = APARTMENT_TITLE;
    }

 if (startScene && startScene.data) {
   syncMiniMapForScene(startScene.data, false);
 }
  }
  hideSceneList();

  // Стартовая подсказка управления туром (не показываем при онлайн-показе, автопоказе и OBS-демо)
  var startControlsHint = document.getElementById('start-controls-hint');
  var startControlsOkBtn = document.getElementById('start-controls-ok-btn');
  var isOnlineModeUrl = /[?&](online|host)=/.test(window.location.search);
  var isAutoshowPreview = window.location.search.indexOf('autoshowPreview=1') !== -1;
  var isContinueFlag = false;
  var obsDemoPref = '';
  try {
    isContinueFlag = sessionStorage.getItem('wolftour_tv_continue') === '1';
    obsDemoPref = sessionStorage.getItem('wolftour_obs_demo_mode') || '';
  } catch (e) {}
  var urlObsParam = (new URLSearchParams(window.location.search)).get('obsDemo') || '';
  if (urlObsParam === 'switch' || urlObsParam === 'slider' || urlObsParam === 'random') {
    obsDemoPref = urlObsParam;
    try { sessionStorage.setItem('wolftour_obs_demo_mode', obsDemoPref); } catch (e) {}
  }
  var isObsDemoActive = !isOnlineModeUrl && !isDomclickMode && !isInIframe && (obsDemoPref === 'switch' || obsDemoPref === 'slider' || obsDemoPref === 'random');
  var suppressAllHints = isOnlineModeUrl || isAutoshowPreview || isContinueFlag || isObsDemoActive;

  if (startControlsHint && ENABLE_START_HINT && !suppressAllHints) {
    var dismissStartHint = function(e) {
      if (e) e.stopPropagation();
      startControlsHint.classList.remove('is-visible');
    };
    requestAnimationFrame(function() {
      requestAnimationFrame(function() {
        startControlsHint.classList.add('is-visible');
      });
    });
    if (startControlsOkBtn) {
      startControlsOkBtn.addEventListener('click', dismissStartHint, { once: true });
    }
  }

  // =========================================================================
  // МОДУЛЬ ИНТЕРАКТИВНОГО КВЕСТА / РОЗЫГРЫША (APP_DATA.quest)
  // =========================================================================
  var questCfg = (data && data.quest && typeof data.quest === 'object') ? data.quest : null;
  var isQuestPreview = window.location.search.indexOf('questPreview=1') !== -1;

  var shouldRunQuest = function() {
    if (!questCfg) return false;
    if (isQuestPreview) return true;
    if (!questCfg.enabled) return false;
    if (!Array.isArray(questCfg.points) || questCfg.points.length === 0) return false;

    var sp = new URLSearchParams(window.location.search);
    if (sp.get('online') || isDomclickMode) return false; // Во время онлайн-показа и на Домклик квест не мешает

    if (!questCfg.onlyByPromoLink) return true;

    var expectedKey = String(questCfg.promoKey || '1').trim();
    var actualPromo = String(sp.get('promo') || '').trim();
    var storeKey = 'wolftour_promo_' + window.location.pathname + '_' + expectedKey;

    if (actualPromo && actualPromo === expectedKey) {
      try { sessionStorage.setItem(storeKey, '1'); } catch (e) {}
      return true;
    }
    try {
      return sessionStorage.getItem(storeKey) === '1';
    } catch (e) {
      return false;
    }
  };

  if (shouldRunQuest() && !isQuestPreview) {
    var qIconSrc = questCfg.icon || 'img/hot_key.png';
    var rootStyle = document.documentElement.style;
    if (questCfg.iconSizeDesktop) rootStyle.setProperty('--quest-icon-size-desktop', questCfg.iconSizeDesktop + 'px');
    if (questCfg.iconSizeMobile) rootStyle.setProperty('--quest-icon-size-mobile', questCfg.iconSizeMobile + 'px');
    if (questCfg.glowColor) rootStyle.setProperty('--quest-glow-color', questCfg.glowColor);
    if (questCfg.glowSize != null) rootStyle.setProperty('--quest-glow-size', questCfg.glowSize + 'px');

    var qHud = document.getElementById('quest-hud-bar');
    var qHudIcon = document.getElementById('quest-hud-icon');
    var qHudLabel = document.getElementById('quest-hud-label');
    var qIntroModal = document.getElementById('quest-intro-modal');
    var qIntroImg = document.getElementById('quest-intro-img');
    var qIntroTitle = document.getElementById('quest-intro-title');
    var qIntroDesc = document.getElementById('quest-intro-desc');
    var qStartBtn = document.getElementById('quest-start-btn');
    var qIntroClose = document.getElementById('quest-intro-close');

    var qFoundToast = document.getElementById('quest-found-toast');
    var qFoundImg = document.getElementById('quest-found-img');
    var qFoundTitle = document.getElementById('quest-found-title');
    var qFoundDesc = document.getElementById('quest-found-desc');
    var qFoundToastTimer = null;

    var qWinModal = document.getElementById('quest-win-modal');
    var qWinClose = document.getElementById('quest-win-close');
    var qWinTitle = document.getElementById('quest-win-title');
    var qWinPrize = document.getElementById('quest-win-prize');
    var qWinCodeWrap = document.getElementById('quest-win-code-wrap');
    var qWinCode = document.getElementById('quest-win-code');
    var qWinDesc = document.getElementById('quest-win-desc');
    var qLeadForm = document.getElementById('quest-lead-form');
    var qLeadName = document.getElementById('quest-lead-name');
    var qLeadPhone = document.getElementById('quest-lead-phone');
    var qLeadSubmit = document.getElementById('quest-lead-submit');
    var qLeadStatus = document.getElementById('quest-lead-status');

    // Счётчик движений пользователя и скрытая ловушка для ботов
    var qUserMoves = 0;
    ['pointermove', 'touchmove', 'wheel'].forEach(function(evtName) {
      window.addEventListener(evtName, function() { qUserMoves++; }, { passive: true });
    });

    var qHoneypotInput = null;
    if (qLeadForm) {
      qHoneypotInput = document.createElement('input');
      qHoneypotInput.type = 'text';
      qHoneypotInput.name = 'company_website';
      qHoneypotInput.tabIndex = -1;
      qHoneypotInput.setAttribute('autocomplete', 'new-password');
      qHoneypotInput.setAttribute('aria-hidden', 'true');
      qHoneypotInput.style.cssText = 'position:absolute;left:-9999px;top:-9999px;opacity:0;pointer-events:none;height:0;width:0;';
      qLeadForm.appendChild(qHoneypotInput);
    }

    // Маска ввода телефона: только 11 цифр (формат 89059055595 или 79059055595)
    if (qLeadPhone) {
      qLeadPhone.setAttribute('inputmode', 'numeric');
      qLeadPhone.setAttribute('maxlength', '11');
      qLeadPhone.addEventListener('input', function() {
        var digits = this.value.replace(/\D/g, '');
        if (digits.length > 11) digits = digits.slice(0, 11);
        this.value = digits;
        if (qLeadStatus && !qLeadStatus.classList.contains('is-hidden')) {
          qLeadStatus.classList.add('is-hidden');
        }
      });
    }

    [qIntroModal, qWinModal].forEach(function(m) {

      if (m) stopTouchAndScrollEventPropagation(m);
    });

    if (qHudIcon) qHudIcon.src = qIconSrc;
    if (qIntroImg) qIntroImg.src = qIconSrc;
    if (qFoundImg) qFoundImg.src = qIconSrc;

    // Выбор случайных точек с приоритетом разных комнат
    var allPts = questCfg.points.slice();
    for (var i = allPts.length - 1; i > 0; i--) {
      var rIdx = Math.floor(Math.random() * (i + 1));
      var tmpPt = allPts[i];
      allPts[i] = allPts[rIdx];
      allPts[rIdx] = tmpPt;
    }

    var targetTotal = Math.min(allPts.length, Math.max(1, parseInt(questCfg.targetCount, 10) || 3));
    var chosenPts = [];
    var usedRooms = {};

    allPts.forEach(function(pt) {
      if (chosenPts.length >= targetTotal) return;
      var scWrap = findSceneById(pt.sceneId);
      var roomKey = scWrap ? scWrap.data.name.replace(/_REPAIR$/i, '') : String(pt.sceneId);
      if (!usedRooms[roomKey]) {
        usedRooms[roomKey] = true;
        chosenPts.push(pt);
      }
    });

    allPts.forEach(function(pt) {
      if (chosenPts.length >= targetTotal) return;
      if (chosenPts.indexOf(pt) === -1) chosenPts.push(pt);
    });

    var foundCount = 0;
    var activeHotspotsByItem = [];
    var generatedCode = '';
    var chosenPrize = '';

    var updateQuestHud = function() {
      if (qHudLabel) {
        qHudLabel.textContent = foundCount + ' из ' + targetTotal;
      }
    };

    var openIntroCard = function() {
      if (!qIntroModal) return;
      if (qIntroTitle) qIntroTitle.textContent = questCfg.startTitle || 'Найдите все ключи и заберите подарок!';
      if (qIntroDesc) qIntroDesc.textContent = questCfg.startText || '';
      if (qStartBtn) qStartBtn.textContent = questCfg.startBtnText || 'Начать поиск';
      qIntroModal.classList.remove('is-hidden');
    };

    var introFlyShown = false;
    var playIntroKeyFly = function() {
      if (introFlyShown || !qHud) return;
      introFlyShown = true;

      var flyer = document.createElement('img');
      flyer.src = qIconSrc;
      flyer.alt = '';
      flyer.className = 'quest-intro-flyer';
      document.body.appendChild(flyer);

      var hudRect = qHud.getBoundingClientRect();
      var hudIconEl = qHudIcon || qHud;
      var targetRect = hudIconEl.getBoundingClientRect();
      var cx = window.innerWidth * 0.5;
      var cy = window.innerHeight * 0.5;
      var tx = (targetRect.left + targetRect.width * 0.5) - cx;
      var ty = (targetRect.top + targetRect.height * 0.5) - cy;
      var endScale = Math.max(0.22, (targetRect.width || 22) / Math.max(24, flyer.offsetWidth || 64));

      requestAnimationFrame(function() {
        flyer.classList.add('is-shown');
        setTimeout(function() {
          flyer.classList.add('is-flying');
          flyer.style.transform = 'translate(calc(-50% + ' + tx.toFixed(1) + 'px), calc(-50% + ' + ty.toFixed(1) + 'px)) scale(' + endScale.toFixed(3) + ')';
          flyer.style.opacity = '0';
          setTimeout(function() {
            qHud.classList.add('is-pulse');
            setTimeout(function() { qHud.classList.remove('is-pulse'); }, 450);
          }, 520);
          setTimeout(function() {
            if (flyer.parentNode) flyer.parentNode.removeChild(flyer);
          }, 820);
        }, 950);
      });
    };

    var closeIntroCard = function() {
      if (qIntroModal) qIntroModal.classList.add('is-hidden');
      if (qHud) qHud.classList.remove('is-hidden');
      updateQuestHud();
      playIntroKeyFly();
    };

    if (qStartBtn) qStartBtn.addEventListener('click', closeIntroCard);
    if (qIntroClose) qIntroClose.addEventListener('click', closeIntroCard);
    if (qHud) {
      qHud.addEventListener('click', function() {
        if (foundCount >= targetTotal && qWinModal) {
          qWinModal.classList.remove('is-hidden');
        } else {
          openIntroCard();
        }
      });
    }

    var triggerQuestWin = function() {
      var prefix = String(questCfg.promoPrefix || 'WOLF').trim().toUpperCase().replace(/[^A-ZА-Я0-9]/g, '') || 'WOLF';
      var rndNum = Math.floor(1000 + Math.random() * 9000);
      generatedCode = prefix + '-' + rndNum;

      var prizesList = Array.isArray(questCfg.prizes)
        ? questCfg.prizes.map(function(p) { return String(p || '').trim(); }).filter(Boolean)
        : [];
      chosenPrize = prizesList.length
        ? prizesList[Math.floor(Math.random() * prizesList.length)]
        : 'Персональный бонус от застройщика';

      if (qWinTitle) qWinTitle.textContent = questCfg.winTitle || 'Поздравляем! Все ключи найдены';
      if (qWinPrize) qWinPrize.textContent = chosenPrize;
      if (qWinCode) qWinCode.textContent = generatedCode;
      if (qWinCodeWrap) qWinCodeWrap.classList.add('is-hidden');
      if (qWinDesc) {
        qWinDesc.textContent = questCfg.winText || 'Оставьте номер телефона, чтобы закрепить подарок:';
        qWinDesc.classList.remove('is-hidden');
      }
      if (qWinModal) qWinModal.classList.remove('is-hidden');
    };

    if (qWinClose) {
      qWinClose.addEventListener('click', function() {
        if (qWinModal) qWinModal.classList.add('is-hidden');
      });
    }

    // Размещение выбранных ключей с учётом выбора: Без ремонта / С ремонтом / Оба
    chosenPts.forEach(function(pt) {
      var itemState = { found: false, spots: [] };
      activeHotspotsByItem.push(itemState);

      var baseWrap = findSceneById(pt.sceneId);
      if (!baseWrap) return;
      var pair = getScenePair(baseWrap);
      var useBase = pt.showBase !== false;
      var useRepair = pt.showRepair !== false;

      var targetScenes = [];
      if (useBase && pair.base) targetScenes.push(pair.base);
      if (useRepair && pair.repair && targetScenes.indexOf(pair.repair) === -1) {
        targetScenes.push(pair.repair);
      }
      if (!targetScenes.length) targetScenes.push(baseWrap);

      targetScenes.forEach(function(scObj) {
        if (!scObj || !scObj.scene) return;
        var el = document.createElement('div');
        el.className = 'hotspot quest-hotspot';
        var img = document.createElement('img');
        img.src = qIconSrc;
        img.alt = 'Ключ';
        img.className = 'quest-hotspot-icon';
        el.appendChild(img);
        stopTouchAndScrollEventPropagation(el);

        el.addEventListener('click', function(e) {
          e.stopPropagation();
          if (itemState.found) return;
          itemState.found = true;
          foundCount++;
          updateQuestHud();

          // Анимация вспышки и растворения, затем удаление сцен
          itemState.spots.forEach(function(s) {
            if (s.el) s.el.classList.add('is-collected');
          });
          setTimeout(function() {
            itemState.spots.forEach(function(s) {
              try { s.container.destroyHotspot(s.hs); } catch (err) {}
            });
          }, 460);

          if (foundCount >= targetTotal) {
            if (qFoundToast) qFoundToast.classList.add('is-hidden');
            setTimeout(triggerQuestWin, 650);
          } else if (qFoundToast) {
            if (qFoundTitle) qFoundTitle.textContent = pt.foundTitle || ('Ключ №' + foundCount + ' из ' + targetTotal + ' найден!');
            if (qFoundDesc) qFoundDesc.textContent = pt.foundText || questCfg.defaultFoundText || '';
            qFoundToast.classList.remove('is-hidden');
            clearTimeout(qFoundToastTimer);
            qFoundToastTimer = setTimeout(function() {
              qFoundToast.classList.add('is-hidden');
            }, 3000);
          }
        });

        var container = scObj.scene.hotspotContainer();
        var hs = container.createHotspot(el, { yaw: pt.yaw, pitch: pt.pitch });
        itemState.spots.push({ container: container, hs: hs, el: el });
      });
    });

    // Показ приветствия квеста строго после закрытия стартовой подсказки «Понятно»
    if (startControlsHint && ENABLE_START_HINT && startControlsOkBtn) {
      startControlsOkBtn.addEventListener('click', function() {
        setTimeout(openIntroCard, 250);
      }, { once: true });
    } else {
      setTimeout(openIntroCard, 450);
    }

    // Отправка данных победителя в облачную функцию
    if (qLeadForm) {
      qLeadForm.addEventListener('submit', function(e) {
        e.preventDefault();
        var clientName = (qLeadName ? qLeadName.value : '').trim();
        var clientPhone = (qLeadPhone ? qLeadPhone.value : '').replace(/\D/g, '');
        if (!clientName || !clientPhone) return;

        // Проверка формата: ровно 11 цифр, начинается с 7 или 8
        if (!/^[78]\d{10}$/.test(clientPhone)) {
          if (qLeadStatus) {
            qLeadStatus.textContent = '⚠️ Введите 11 цифр номера в формате 89059055595 или 79059055595';
            qLeadStatus.classList.remove('is-hidden');
          }
          if (qLeadPhone) qLeadPhone.focus();
          return;
        }

        // Если бот заполнил скрытое поле — имитируем успех, но в MAX ничего не отправляем
        if (qHoneypotInput && qHoneypotInput.value.trim() !== '') {
          if (qLeadForm) qLeadForm.classList.add('is-hidden');
          if (qWinDesc) qWinDesc.classList.add('is-hidden');
          if (qWinCodeWrap) qWinCodeWrap.classList.remove('is-hidden');
          if (qLeadStatus) {
            qLeadStatus.textContent = '✓ Готово! Подарок и код ' + generatedCode + ' зафиксированы за вашим номером. В ближайшее время с Вами свяжутся';
            qLeadStatus.classList.remove('is-hidden');
          }
          return;
        }

        if (qLeadSubmit) {
          qLeadSubmit.disabled = true;
          qLeadSubmit.textContent = '⏳ Отправляем код менеджеру...';
        }

        var endpoint = questCfg.webhookUrl || '../send-lead.php';
        var rec = questCfg.recipients || {};

        fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            apartment: APARTMENT_TITLE,
            pageUrl: window.location.href,
            name: clientName,
            phone: clientPhone,
            promoCode: generatedCode,
            prize: chosenPrize,
            company_website: qHoneypotInput ? qHoneypotInput.value : '',
            meta: {
              moves: qUserMoves,
              ua: navigator.userAgent || '',
              ref: document.referrer || ''
            },
            recipients: {
              maxMe: String(rec.maxMe || '').trim(),
              maxClient: String(rec.maxClient || '').trim(),
              emailMe: String(rec.emailMe || '').trim(),
              emailClient: String(rec.emailClient || '').trim()
            }
          })
        }).then(function(r) {
          return r.json();
        }).then(function() {
          if (qLeadForm) qLeadForm.classList.add('is-hidden');
          if (qWinDesc) qWinDesc.classList.add('is-hidden');
          if (qWinCodeWrap) qWinCodeWrap.classList.remove('is-hidden');
          if (qLeadStatus) {
            qLeadStatus.textContent = '✓ Готово! Подарок и код ' + generatedCode + ' зафиксированы за вашим номером. В ближайшее время с Вами свяжутся';
            qLeadStatus.classList.remove('is-hidden');
          }
        }).catch(function() {
          if (qLeadForm) qLeadForm.classList.add('is-hidden');
          if (qWinDesc) qWinDesc.classList.add('is-hidden');
          if (qWinCodeWrap) qWinCodeWrap.classList.remove('is-hidden');
          if (qLeadStatus) {
            qLeadStatus.textContent = '✓ Ваш код ' + generatedCode + ' сформирован и передан менеджеру! С Вами свяжутся в ближайшее время. Приятного просмотра.';
            qLeadStatus.classList.remove('is-hidden');
          }
        });
      });
    }
  }

  // API живого предпросмотра для Конструктора квеста (?questPreview=1)
  if (isQuestPreview) {
    if (startControlsHint) startControlsHint.style.display = 'none';
    var qPreviewSpots = [];
    window._wolfQuestPreview = {
      getState: function() {
        var curRaw = viewer.scene();
        var activeWrap = null;
        for (var i = 0; i < scenes.length; i++) {
          if (scenes.at(i).scene === curRaw) { activeWrap = scenes.at(i); break; }
        }
        var v = viewer.view();
        var isRepNow = isSliderModeActive ? (currentSplitRatio < 0.5) : isWhiteStyle;
        return {
          sceneId: activeWrap ? activeWrap.data.id : (scenes.at(0) ? scenes.at(0).data.id : ''),
          sceneName: activeWrap ? (activeWrap.data.name || activeWrap.data.id) : '',
          isRepairView: isRepNow,
          yaw: v ? v.yaw() : 0,
          pitch: v ? v.pitch() : 0
        };
      },
      focusPoint: function(pt) {
        if (!pt) return;
        var wrap = findSceneById(pt.sceneId);
        if (wrap) {
          var isRepPt = /_REPAIR$/i.test(wrap.data.name || '') || (pt.showBase === false && pt.showRepair !== false);
          if (!isSliderModeActive && finishToggleInput && Boolean(isWhiteStyle) !== Boolean(isRepPt)) {
            finishToggleInput.checked = Boolean(isRepPt);
            finishToggleInput.dispatchEvent(new Event('change'));
          }
          switchScene(wrap, false);
        }
        setTimeout(function() {
          var v = viewer.view();
          if (v) {
            v.setParameters({ yaw: pt.yaw, pitch: pt.pitch, fov: v.fov() });
            viewer._dirty = true;
            viewer.emit('viewChange');
          }
        }, 60);
      },
      syncPreview: function(cfg) {
        qPreviewSpots.forEach(function(item) {
          try { item.container.destroyHotspot(item.hs); } catch (e) {}
        });
        qPreviewSpots = [];
        if (!cfg) return;

        var rs = document.documentElement.style;
        if (cfg.iconSizeDesktop) rs.setProperty('--quest-icon-size-desktop', cfg.iconSizeDesktop + 'px');
        if (cfg.iconSizeMobile) rs.setProperty('--quest-icon-size-mobile', cfg.iconSizeMobile + 'px');
        if (cfg.glowColor) rs.setProperty('--quest-glow-color', cfg.glowColor);
        if (cfg.glowSize != null) rs.setProperty('--quest-glow-size', cfg.glowSize + 'px');

        var iconSrc = cfg.icon || 'img/hot_key.png';
        (cfg.points || []).forEach(function(pt, idx) {
          var baseWrap = findSceneById(pt.sceneId);
          if (!baseWrap) return;
          var pair = getScenePair(baseWrap);
          var useBase = pt.showBase !== false;
          var useRepair = pt.showRepair !== false;
          var targets = [];
          if (useBase && pair.base) targets.push(pair.base);
          if (useRepair && pair.repair && targets.indexOf(pair.repair) === -1) targets.push(pair.repair);

          targets.forEach(function(scObj) {
            if (!scObj || !scObj.scene) return;
            var el = document.createElement('div');
            el.className = 'hotspot quest-hotspot';
            el.innerHTML =
              '<img src="' + iconSrc + '" class="quest-hotspot-icon" alt="">' +
              '<div style="position:absolute;top:-20px;left:50%;transform:translateX(-50%);background:#facc15;color:#000;font-size:10px;font-weight:800;padding:1px 6px;border-radius:4px;white-space:nowrap;">#' + (idx + 1) + '</div>';
            var cont = scObj.scene.hotspotContainer();
            var hs = cont.createHotspot(el, { yaw: pt.yaw, pitch: pt.pitch });
            qPreviewSpots.push({ container: cont, hs: hs });
          });
        });
        viewer._dirty = true;
      }
    };
  }

  // Логика сравнения отделки: динамическое переключение Шторка (slider) / iOS-тумблер (switch)
  var switchWrapper = document.querySelector('.ios-switch-wrapper');
  var finishToggleInput = document.getElementById('finish-variant-toggle-btn');
  var mapImageEl = document.getElementById('mini-map-img');
  var hintBox = document.getElementById('finish-variant-hint');
  var compareSliderEl = document.getElementById('repair-compare-slider');
  var compareHandleEl = document.getElementById('repair-compare-handle');
  var hasAnyRepairScenes = (data.scenes || []).some(function(s) { return /_REPAIR$/i.test(s.name || ''); });

  var resolvedPlanUrls = {};
  var activePlanBase = '';
  function setMiniMapPlan(baseName) {
    if (!mapImageEl || activePlanBase === baseName) return;
    activePlanBase = baseName;
    if (resolvedPlanUrls[baseName]) {
      mapImageEl.src = resolvedPlanUrls[baseName];
      return;
    }
    var exts = ['webp', 'png', 'jpg'];
    var idx = 0;
    function tryNext() {
      if (idx >= exts.length) return;
      var candidate = 'img/' + baseName + '.' + exts[idx++] + mediaVerTail;
      var probe = new Image();
      probe.onload = function() {
        resolvedPlanUrls[baseName] = candidate;
        if (activePlanBase === baseName) {
          mapImageEl.src = candidate;
          setTimeout(centerMapOnActivePoint, 30);
        }
      };
      probe.onerror = tryNext;
      probe.src = candidate;
    }
    tryNext();
  }

  var draggingSlider = false;
  var demoAnimId = null;

  var stopSliderDemo = function() {
    if (demoAnimId) {
      cancelAnimationFrame(demoAnimId);
      demoAnimId = null;
    }
  };

  var applySplitRatio = function(ratio) {
    currentSplitRatio = Math.max(0, Math.min(1, ratio));
    if (compareSliderEl) {
      compareSliderEl.style.left = (currentSplitRatio * 100).toFixed(2) + '%';
    }
    if (viewer.setSplitRatio) viewer.setSplitRatio(currentSplitRatio);

    var curFl = floorsList.find(function(f) { return String(f.id) === activeFloorId; }) || floorsList.at(0);
    var flBase = ((curFl && curFl.image) ? curFl.image : 'img/plan.jpg').replace(/^img\//i, '').replace(/\.(jpg|jpeg|png|webp)$/i, '');
    setMiniMapPlan(currentSplitRatio > 0.5 ? flBase : (flBase + '_REPAIR'));
    if (typeof window._syncDollhouseRepair === 'function') window._syncDollhouseRepair();
  };

  var syncSwitchInterface = function() {
    if (finishToggleInput) finishToggleInput.checked = isWhiteStyle;
    selectMapFloor(activeFloorId, false);
    if (typeof window._syncDollhouseRepair === 'function') window._syncDollhouseRepair();
  };

  var wmModeToggleBtn = null;
  var updateWmModeBtnLabel = function() {
    if (!wmModeToggleBtn) return;
    wmModeToggleBtn.innerHTML = isSliderModeActive
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="10" rx="5"/><circle cx="17" cy="12" r="3"/></svg><span>Режим: Тумблер</span>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="3" x2="12" y2="21"/><polyline points="8 8 4 12 8 16"/><polyline points="16 8 20 12 16 16"/></svg><span>Режим: Шторка</span>';
  };

  var setRepairCompareMode = function(nextMode, skipDemo) {
    if (!ENABLE_REPAIR_SWITCH || !hasAnyRepairScenes) return;
    var wantSlider = (nextMode === 'slider');
    if (isSliderModeActive === wantSlider) return;

    stopSliderDemo();
    var curRaw = viewer.scene();
    var activeWrap = null;
    for (var i = 0; i < scenes.length; i++) {
      if (scenes.at(i).scene === curRaw) { activeWrap = scenes.at(i); break; }
    }

    if (wantSlider) {
      currentSplitRatio = isWhiteStyle ? 0.25 : 0.5;
      isSliderModeActive = true;
      REPAIR_COMPARE_MODE = 'slider';
      if (switchWrapper) switchWrapper.style.display = 'none';
      if (hintBox) hintBox.style.display = 'none';
      if (compareSliderEl) {
        compareSliderEl.classList.remove('is-hidden');
        compareSliderEl.style.left = (currentSplitRatio * 100).toFixed(2) + '%';
      }
      if (activeWrap) switchScene(activeWrap, true);
      applySplitRatio(currentSplitRatio);
    } else {
      isWhiteStyle = currentSplitRatio <= 0.5;
      isSliderModeActive = false;
      REPAIR_COMPARE_MODE = 'switch';
      if (compareSliderEl) {
        compareSliderEl.classList.add('is-hidden');
        compareSliderEl.classList.remove('is-pulsing', 'is-dragging');
      }
      if (viewer.setCompareScene) viewer.setCompareScene(null, 0.5);
      if (switchWrapper) {
        switchWrapper.classList.remove('is-hidden');
        switchWrapper.style.display = '';
      }
      syncSwitchInterface();
      if (activeWrap) switchScene(activeWrap, true);
    }
    updateWmModeBtnLabel();
    if (typeof window._wolfNotifyLiveDirty === 'function') window._wolfNotifyLiveDirty();
  };

  window._wolfSetRepairCompareMode = function(m) { setRepairCompareMode(m, true); };
  window._wolfGetRepairCompareState = function() {
    return {
      mode: isSliderModeActive ? 'slider' : 'switch',
      splitRatio: currentSplitRatio,
      repair: Boolean(isWhiteStyle)
    };
  };

  if (compareSliderEl && compareHandleEl) {
    var updateSliderByClientX = function(clientX) {
      var rect = panoElement.getBoundingClientRect();
      applySplitRatio((clientX - rect.left) / Math.max(1, rect.width));
      if (typeof window._wolfNotifyLiveDirty === 'function') window._wolfNotifyLiveDirty();
    };

    compareHandleEl.addEventListener('touchstart', function(e) {
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    compareHandleEl.addEventListener('touchmove', function(e) {
      if (e.cancelable) e.preventDefault();
    }, { passive: false });

    compareHandleEl.addEventListener('pointerdown', function(e) {
      e.stopPropagation();
      if (e.cancelable) e.preventDefault();
      stopSliderDemo();
      draggingSlider = true;
      compareSliderEl.classList.remove('is-pulsing');
      compareSliderEl.classList.add('is-dragging');
      compareHandleEl.setPointerCapture(e.pointerId);
    });
    compareHandleEl.addEventListener('pointermove', function(e) {
      if (!draggingSlider) return;
      e.stopPropagation();
      updateSliderByClientX(e.clientX);
    });
    var endSliderDrag = function() {
      if (!draggingSlider) return;
      draggingSlider = false;
      compareSliderEl.classList.remove('is-dragging');
      if (typeof window._wolfNotifyLiveDirty === 'function') window._wolfNotifyLiveDirty();
    };
    compareHandleEl.addEventListener('pointerup', endSliderDrag);
    compareHandleEl.addEventListener('pointercancel', endSliderDrag);

    window._wolfSetSliderRatio = function(r) {
      stopSliderDemo();
      compareSliderEl.classList.remove('is-pulsing');
      applySplitRatio(r);
    };

    window._wolfAnimateSliderToZero = function() {
      stopSliderDemo();
      compareSliderEl.classList.remove('is-pulsing');
      var startRatio = currentSplitRatio;
      if (startRatio <= 0.005) {
        applySplitRatio(0);
        return;
      }
      var t0 = null;
      var anim = function(ts) {
        if (draggingSlider) return;
        if (!t0) t0 = ts;
        var p = Math.min(1, (ts - t0) / 650);
        var ease = 1 - Math.pow(1 - p, 3);
        applySplitRatio(startRatio * (1 - ease));
        if (p < 1) requestAnimationFrame(anim);
      };
      requestAnimationFrame(anim);
    };
  }

  if (finishToggleInput) {
    finishToggleInput.addEventListener('change', function(event) {
      event.stopPropagation();
      isWhiteStyle = this.checked;
      if (hintBox && !hintBox.classList.contains('is-dismissed')) {
        hintBox.classList.remove('is-visible');
        hintBox.classList.add('is-dismissed');
      }
      syncSwitchInterface();
      var currentScene = viewer.scene();
      if (currentScene) {
        for (var i = 0; i < scenes.length; i++) {
          if (scenes[i].scene === currentScene) {
            switchScene(scenes[i], true);
            break;
          }
        }
      }
      if (typeof window._wolfNotifyLiveDirty === 'function') window._wolfNotifyLiveDirty();
    });
  }

  if (!ENABLE_REPAIR_SWITCH || !hasAnyRepairScenes) {
    if (switchWrapper) switchWrapper.style.display = 'none';
    if (hintBox) hintBox.style.display = 'none';
    if (compareSliderEl) compareSliderEl.classList.add('is-hidden');
    setMiniMapPlan('plan');
  } else if (isSliderModeActive) {
    if (switchWrapper) switchWrapper.style.display = 'none';
    if (hintBox) hintBox.style.display = 'none';
    setMiniMapPlan('plan_REPAIR');
    if (compareSliderEl) {
      compareSliderEl.classList.remove('is-hidden');
      compareSliderEl.style.left = (currentSplitRatio * 100) + '%';
      if (!suppressAllHints) {
        compareSliderEl.classList.add('is-pulsing');
        var playSliderDemo = function() {
          if (draggingSlider || window.WOLF_LIVE_ACTIVE) return;
          var duration = 4500;
          var amplitude = 0.33;
          var startTs = null;
          var step = function(ts) {
            if (draggingSlider || window.WOLF_LIVE_ACTIVE || !isSliderModeActive) return;
            if (!startTs) startTs = ts;
            var t = Math.min(1, (ts - startTs) / duration);
            var offset = -Math.sin(t * Math.PI * 2) * amplitude * Math.sin(t * Math.PI);
            applySplitRatio(0.5 + offset);
            if (t < 1) demoAnimId = requestAnimationFrame(step);
            else { applySplitRatio(0.5); demoAnimId = null; }
          };
          demoAnimId = requestAnimationFrame(step);
        };
        if (startControlsHint && ENABLE_START_HINT && startControlsOkBtn) {
          startControlsOkBtn.addEventListener('click', function() { setTimeout(playSliderDemo, 200); }, { once: true });
        } else {
          setTimeout(playSliderDemo, 500);
        }
      }
    }
  } else {
    if (compareSliderEl) compareSliderEl.classList.add('is-hidden');
    syncSwitchInterface();
    if (finishToggleInput && hintBox) {
      if (!ENABLE_SWITCH_HINT || suppressAllHints) {
        hintBox.style.display = 'none';
      } else if (!finishToggleInput.checked) {
        requestAnimationFrame(function() {
          requestAnimationFrame(function() {
            if (!finishToggleInput.checked && !hintBox.classList.contains('is-dismissed')) {
              hintBox.classList.add('is-visible');
            }
          });
        });
      }
    }
  }

  // Вращение луча радара на мини-карте
  function syncRadarAngle(viewObj) {
    var mapDot = document.getElementById('mini-map-dot');
    if (!mapDot || !viewObj) return;
    var degrees = viewObj.yaw() * (180 / Math.PI);
    mapDot.style.transform = 'translate(-50%, -50%) rotate(' + (degrees + RADAR_ANGLE_OFFSET) + 'deg)';
  }

  viewer.addEventListener('viewChange', function() {
    var currentScene = viewer.scene();
    if (currentScene) syncRadarAngle(currentScene.view());
  });

  if (startScene && startScene.view) {
    syncRadarAngle(startScene.view);
  }

  var mapHintBox = document.getElementById('mini-map-hint');

  if (!ENABLE_MINIMAP) {
    var btnMap = document.getElementById('mini-map-toggle-btn');
    var wrapMap = document.getElementById('mini-map-wrapper');
    if (btnMap) btnMap.style.display = 'none';
    if (wrapMap) wrapMap.style.display = 'none';
    if (mapHintBox) mapHintBox.style.display = 'none';
  }

  // =========================================================================
  // МОДУЛЬ КУКОЛЬНОГО ДОМИКА (3D-ПЛАН СВЕРХУ С ТОЧКАМИ ВХОДА)
  // =========================================================================
  var dhOverlay = document.getElementById('dollhouse-overlay');
  var dhFloorsBarEl = document.getElementById('dollhouse-floors');
  var dhViewport = document.getElementById('dollhouse-viewport');
  var dhInner = document.getElementById('dollhouse-inner');
  var dhImg = document.getElementById('dollhouse-img');
  var dhPointsEl = document.getElementById('dollhouse-points');
  var dhOpenBtn = document.getElementById('dollhouse-open-btn');
  var dhEnterBtn = document.getElementById('dollhouse-enter-btn');

  var dhScenesWithCoords = (data.scenes || []).filter(function(s) {
    return !(s.name && s.name.endsWith('_REPAIR')) && s.dollhouseCoords && s.dollhouseCoords.left && s.dollhouseCoords.top;
  });
  var hasDollhouseFeature = Boolean(ENABLE_DOLLHOUSE && dhOverlay && dhScenesWithCoords.length > 0);
  var dhResolvedUrls = {};
  var dhActiveBase = '';
  var dhAnimTimer = null;
  var activeDhFloorId = floorsList.at(0).id;

  var mapBtnSyncEl = document.getElementById('mini-map-toggle-btn');
  if (mapBtnSyncEl) {
    var customMapTxt = String(MINIMAP_BTN_TEXT || '').trim();
    mapBtnSyncEl.textContent = customMapTxt || (hasDollhouseFeature ? '2D-план' : 'Планировка');
  }
  if (dhOpenBtn) {
    dhOpenBtn.textContent = String(DOLLHOUSE_BTN_TEXT || '3D-план').trim() || '3D-план';
  }

  function setDollhouseImage(baseName) {
    if (!dhImg || dhActiveBase === baseName) return;
    dhActiveBase = baseName;
    if (dhResolvedUrls[baseName]) {
      dhImg.src = dhResolvedUrls[baseName];
      return;
    }
    var exts = ['webp', 'jpg', 'png'];
    var idx = 0;
    function tryNextDh() {
      if (idx >= exts.length) return;
      var cand = 'img/' + baseName + '.' + exts[idx++] + mediaVerTail;
      var probe = new Image();
      probe.onload = function() {
        dhResolvedUrls[baseName] = cand;
        if (dhActiveBase === baseName) dhImg.src = cand;
      };
      probe.onerror = tryNextDh;
      probe.src = cand;
    }
    tryNextDh();
  }

  function getDhFloorBase(floorObj) {
    var rawImg = (floorObj && floorObj.dollhouseImage) ? floorObj.dollhouseImage : 'img/dollhouse.jpg';
    var clean = rawImg.replace(/^img\//i, '').replace(/_REPAIR(?=\.(jpg|jpeg|png|webp)$)/i, '').replace(/\.(jpg|jpeg|png|webp)$/i, '');
    var showRep = isSliderModeActive ? (currentSplitRatio <= 0.5) : isWhiteStyle;
    return showRep ? (clean + '_REPAIR') : clean;
  }

  function renderDollhouseFloorPoints(floorId) {
    if (!dhPointsEl) return;
    dhPointsEl.innerHTML = '';
    dhScenesWithCoords.forEach(function(scData) {
      var scFloor = (scData.dollhouseCoords && scData.dollhouseCoords.floorId)
        ? String(scData.dollhouseCoords.floorId)
        : ((scData.mapCoords && scData.mapCoords.floorId) ? String(scData.mapCoords.floorId) : floorsList.at(0).id);
      if (scFloor !== String(floorId)) return;

      var pt = document.createElement('button');
      pt.type = 'button';
      pt.className = 'dh-room-point' + (DOLLHOUSE_SHOW_POINTS ? '' : ' is-label-only');
      pt.style.left = scData.dollhouseCoords.left;
      pt.style.top = scData.dollhouseCoords.top;
      var labelTxt = (scData.dollhouseCoords.label || scData.name || '').trim();
      pt.innerHTML = (DOLLHOUSE_SHOW_POINTS ? '<span class="dh-point-dot"></span>' : '') +
        (labelTxt ? '<span class="dh-point-label">' + labelTxt + '</span>' : '');
      pt.addEventListener('pointerenter', function(e) { prefetchOnHover(e, scData.id); });
      pt.addEventListener('click', function(e) {
        e.stopPropagation();
        var targetWrap = findSceneById(scData.id);
        if (targetWrap) switchScene(targetWrap, false);
        closeDollhouse(scData.dollhouseCoords.left, scData.dollhouseCoords.top);
      });
      dhPointsEl.appendChild(pt);
    });
  }

  function selectDollhouseFloor(floorId) {
    activeDhFloorId = String(floorId);
    var floorObj = floorsList.find(function(f) { return String(f.id) === activeDhFloorId; }) || floorsList.at(0);
    if (dhFloorsBarEl) {
      if (floorsList.length > 1) {
        dhFloorsBarEl.classList.remove('is-hidden');
        dhFloorsBarEl.innerHTML = '';
        floorsList.forEach(function(fl) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'map-floor-btn' + (String(fl.id) === activeDhFloorId ? ' is-active' : '');
          b.textContent = fl.name || (fl.id + ' этаж');
          b.addEventListener('click', function(e) {
            e.stopPropagation();
            selectDollhouseFloor(fl.id);
          });
          dhFloorsBarEl.appendChild(b);
        });
      } else {
        dhFloorsBarEl.classList.add('is-hidden');
      }
    }
    setDollhouseImage(getDhFloorBase(floorObj));
    renderDollhouseFloorPoints(activeDhFloorId);
    if (typeof resetDhViewTransform === 'function') resetDhViewTransform();
  }

  function syncDollhouseRepairState() {
    if (!hasDollhouseFeature) return;
    var floorObj = floorsList.find(function(f) { return String(f.id) === activeDhFloorId; }) || floorsList.at(0);
    setDollhouseImage(getDhFloorBase(floorObj));
  }

  var dhPanX = 0, dhPanY = 0, dhUserZoom = 1;
  var DH_MIN_ZOOM = 0.85; // Запас 15% по краям при отдалении
  var DH_MAX_ZOOM = 3.75; // Увеличено на 25% (было 3.0)

  function applyDhTransform() {
    if (!dhViewport || !dhInner) return;
    var baseW = dhInner.offsetWidth;
    var baseH = dhInner.offsetHeight;
    if (!baseW || !baseH) return;

    dhUserZoom = Math.max(DH_MIN_ZOOM, Math.min(DH_MAX_ZOOM, dhUserZoom));
    var scaledW = baseW * dhUserZoom;
    var scaledH = baseH * dhUserZoom;

    var isMobDh = document.body.classList.contains('mobile');
    var vpW = dhViewport.clientWidth;
    var vpH = dhViewport.clientHeight;
    var padX = isMobDh ? 12 : 16;
    var padTop = isMobDh ? 56 : 48;
    var padBottom = isMobDh ? 58 : 66;
    var availW = Math.max(100, vpW - padX * 2);
    var availH = Math.max(100, vpH - padTop - padBottom);

    if (scaledW <= availW) {
      dhPanX = padX + (availW - scaledW) * 0.5;
    } else {
      dhPanX = Math.max(vpW - padX - scaledW, Math.min(padX, dhPanX));
    }

    if (scaledH <= availH) {
      dhPanY = padTop + (availH - scaledH) * 0.5;
    } else {
      dhPanY = Math.max(vpH - padBottom - scaledH, Math.min(padTop, dhPanY));
    }

    dhInner.style.transformOrigin = '0 0';
    dhInner.style.transform = 'translate3d(' + dhPanX.toFixed(1) + 'px, ' + dhPanY.toFixed(1) + 'px, 0px) scale(' + dhUserZoom.toFixed(4) + ')';
  }

  function resetDhViewTransform() {
    dhUserZoom = 1;
    dhPanX = 0;
    dhPanY = 0;
    applyDhTransform();
  }

  function zoomDhAtPoint(targetZoom, clientX, clientY) {
    if (!dhViewport || !dhInner) return;
    var clampedZoom = Math.max(DH_MIN_ZOOM, Math.min(DH_MAX_ZOOM, targetZoom));
    if (Math.abs(clampedZoom - dhUserZoom) < 0.0001) return;
    var vpRect = dhViewport.getBoundingClientRect();
    var localX = clientX - vpRect.left;
    var localY = clientY - vpRect.top;
    var imgX = (localX - dhPanX) / dhUserZoom;
    var imgY = (localY - dhPanY) / dhUserZoom;
    dhUserZoom = clampedZoom;
    dhPanX = localX - imgX * dhUserZoom;
    dhPanY = localY - imgY * dhUserZoom;
    applyDhTransform();
  }

  function closeDollhouse(originLeftPct, originTopPct) {
    if (!dhOverlay || dhOverlay.classList.contains('is-hidden')) return;
    clearTimeout(dhAnimTimer);
    if (dhInner) {
      dhInner.classList.remove('is-interacting', 'is-panning');
      var baseW = dhInner.offsetWidth || 1;
      var baseH = dhInner.offsetHeight || 1;
      var ox = (parseFloat(originLeftPct) || 50) / 100 * baseW;
      var oy = (parseFloat(originTopPct) || 50) / 100 * baseH;
      var diveScale = dhUserZoom * 2.3;
      var diveX = dhPanX + ox * dhUserZoom - ox * diveScale;
      var diveY = dhPanY + oy * dhUserZoom - oy * diveScale;
      dhInner.style.transformOrigin = '0 0';
      dhInner.style.transform = 'translate3d(' + diveX.toFixed(1) + 'px, ' + diveY.toFixed(1) + 'px, 0px) scale(' + diveScale.toFixed(4) + ')';
    }
    dhOverlay.classList.add('is-fading-out');
    document.body.classList.remove('dollhouse-active');
    dhAnimTimer = setTimeout(function() {
      dhOverlay.classList.add('is-hidden');
      dhOverlay.classList.remove('is-fading-out');
      resetDhViewTransform();
    }, 1100);
  }

  function openDollhouse(instant) {
    if (!hasDollhouseFeature || !dhOverlay) return;
    clearTimeout(dhAnimTimer);
    var targetDhFloor = (currentActiveSceneData && currentActiveSceneData.dollhouseCoords && currentActiveSceneData.dollhouseCoords.floorId)
      ? String(currentActiveSceneData.dollhouseCoords.floorId)
      : ((currentActiveSceneData && currentActiveSceneData.mapCoords && currentActiveSceneData.mapCoords.floorId)
        ? String(currentActiveSceneData.mapCoords.floorId)
        : floorsList.at(0).id);
    selectDollhouseFloor(targetDhFloor);
    hideSceneList();
    if (mapWrapper) mapWrapper.classList.remove('active-state');
    if (mapOpenBtn) mapOpenBtn.classList.remove('hidden-state');
    if (mapHintBox && !mapHintBox.classList.contains('is-dismissed')) {
      mapHintBox.classList.remove('is-visible');
      mapHintBox.classList.add('is-dismissed');
    }
    document.body.classList.add('dollhouse-active');

    dhOverlay.classList.remove('is-hidden');
    if (instant) {
      dhOverlay.classList.remove('is-fading-out');
      if (dhInner) dhInner.classList.remove('is-interacting', 'is-panning');
      resetDhViewTransform();
      return;
    }

    var origL = '50%', origT = '50%';
    if (currentActiveSceneData) {
      var baseCurName = String(currentActiveSceneData.name || '').replace(/_REPAIR$/i, '');
      var matchedDh = dhScenesWithCoords.find(function(s) {
        return s.id === currentActiveSceneData.id || String(s.name || '').replace(/_REPAIR$/i, '') === baseCurName;
      });
      if (matchedDh && matchedDh.dollhouseCoords) {
        origL = matchedDh.dollhouseCoords.left;
        origT = matchedDh.dollhouseCoords.top;
      }
    }

    dhUserZoom = 1;
    applyDhTransform();
    if (dhInner) {
      dhInner.classList.add('is-interacting');
      var baseW = dhInner.offsetWidth || 1;
      var baseH = dhInner.offsetHeight || 1;
      var ox = (parseFloat(origL) || 50) / 100 * baseW;
      var oy = (parseFloat(origT) || 50) / 100 * baseH;
      var startScale = 2.3;
      var startX = dhPanX + ox - ox * startScale;
      var startY = dhPanY + oy - oy * startScale;
      dhInner.style.transformOrigin = '0 0';
      dhInner.style.transform = 'translate3d(' + startX.toFixed(1) + 'px, ' + startY.toFixed(1) + 'px, 0px) scale(' + startScale + ')';
    }
    dhOverlay.classList.add('is-fading-out');
    void dhOverlay.offsetWidth;
    requestAnimationFrame(function() {
      requestAnimationFrame(function() {
        if (dhInner) dhInner.classList.remove('is-interacting');
        dhOverlay.classList.remove('is-fading-out');
        applyDhTransform();
      });
    });
  }

  if (dhImg) {
    dhImg.addEventListener('load', applyDhTransform);
  }

  if (dhViewport && dhInner) {
    var dhPointers = {};
    var isPanningDh = false, dhStartX = 0, dhStartY = 0, pinchStartDist = 0, pinchStartZoom = 1;

    dhViewport.addEventListener('wheel', function(e) {
      if (!dhOverlay || dhOverlay.classList.contains('is-hidden')) return;
      e.preventDefault();
      e.stopPropagation();
      dhInner.classList.add('is-interacting');
      var factor = e.deltaY < 0 ? 1.15 : 0.87;
      zoomDhAtPoint(dhUserZoom * factor, e.clientX, e.clientY);
    }, { passive: false });

    dhViewport.addEventListener('pointerdown', function(e) {
      if (e.target && (e.target.closest('.dh-room-point') || e.target.closest('.dollhouse-bottom-bar') || e.target.closest('.dh-floors-bar'))) return;
      dhPointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(dhPointers);
      dhInner.classList.add('is-interacting');
      if (ids.length === 2) {
        isPanningDh = false;
        var p1 = dhPointers[ids[0]], p2 = dhPointers[ids[1]];
        pinchStartDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        pinchStartZoom = dhUserZoom;
        dhInner.classList.add('is-panning');
      } else if (ids.length === 1) {
        isPanningDh = true;
        dhStartX = e.clientX - dhPanX;
        dhStartY = e.clientY - dhPanY;
        dhInner.classList.add('is-panning');
      }
      try { dhViewport.setPointerCapture(e.pointerId); } catch (err) {}
    });

    dhViewport.addEventListener('pointermove', function(e) {
      if (!dhPointers[e.pointerId]) return;
      dhPointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(dhPointers);
      if (ids.length === 2 && pinchStartDist > 0) {
        var p1 = dhPointers[ids[0]], p2 = dhPointers[ids[1]];
        var dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        var midX = (p1.x + p2.x) * 0.5;
        var midY = (p1.y + p2.y) * 0.5;
        zoomDhAtPoint(pinchStartZoom * (dist / pinchStartDist), midX, midY);
      } else if (isPanningDh && ids.length === 1) {
        dhPanX = e.clientX - dhStartX;
        dhPanY = e.clientY - dhStartY;
        applyDhTransform();
      }
    });

    var endDhPointer = function(e) {
      delete dhPointers[e.pointerId];
      var ids = Object.keys(dhPointers);
      if (ids.length < 2) pinchStartDist = 0;
      if (ids.length === 0) {
        isPanningDh = false;
        dhInner.classList.remove('is-panning');
      } else if (ids.length === 1) {
        var rem = dhPointers[ids[0]];
        isPanningDh = true;
        dhStartX = rem.x - dhPanX;
        dhStartY = rem.y - dhPanY;
      }
    };
    dhViewport.addEventListener('pointerup', endDhPointer);
    dhViewport.addEventListener('pointercancel', endDhPointer);
    window.addEventListener('resize', applyDhTransform);
  }

  if (hasDollhouseFeature && dhPointsEl) {
    document.body.classList.add('has-dollhouse');
    if (dhOpenBtn) dhOpenBtn.classList.remove('is-hidden');
    selectDollhouseFloor(floorsList.at(0).id);

    if (dhOpenBtn) {
      dhOpenBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        openDollhouse();
      });
    }
    if (dhEnterBtn) {
      dhEnterBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        closeDollhouse('50%', '50%');
      });
    }

    var dhLabelsBtn = document.getElementById('dollhouse-labels-btn');
    var dhLabelsHidden = false;
    var setDollhouseLabelsHidden = function(hidden) {
      dhLabelsHidden = Boolean(hidden);
      if (dhPointsEl) dhPointsEl.classList.toggle('is-labels-hidden', dhLabelsHidden);
      if (dhLabelsBtn) {
        dhLabelsBtn.classList.toggle('is-hidden-mode', dhLabelsHidden);
        dhLabelsBtn.textContent = dhLabelsHidden ? 'Показать названия' : 'Скрыть названия';
      }
    };
    window._wolfSetDollhouseLabelsHidden = setDollhouseLabelsHidden;
    window._wolfGetDollhouseState = function() {
      return {
        open: Boolean(hasDollhouseFeature && dhOverlay && !dhOverlay.classList.contains('is-hidden')),
        floorId: String(activeDhFloorId || '1'),
        labelsHidden: Boolean(dhLabelsHidden)
      };
    };
    window._wolfApplyDollhouseState = function(dhSt) {
      if (!hasDollhouseFeature || !dhSt) return;
      var isOpenNow = Boolean(dhOverlay && !dhOverlay.classList.contains('is-hidden'));
      if (dhSt.open) {
        if (!isOpenNow) openDollhouse(false);
        if (dhSt.floorId && String(dhSt.floorId) !== String(activeDhFloorId)) {
          selectDollhouseFloor(dhSt.floorId);
        }
        setDollhouseLabelsHidden(Boolean(dhSt.labelsHidden));
      } else if (isOpenNow) {
        closeDollhouse('50%', '50%');
      }
    };
    if (dhLabelsBtn && dhPointsEl) {
      dhLabelsBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        setDollhouseLabelsHidden(!dhLabelsHidden);
      });
    }

    var isCleanPreviewUrl = /[?&](uiPreview|mobileSim|questPreview|online|host)=/.test(window.location.search);
    if (START_WITH_DOLLHOUSE && !isCleanPreviewUrl) {
      if (startControlsHint) startControlsHint.classList.remove('is-visible');
      openDollhouse(true);
    }
  }
  window._syncDollhousePannable = applyDhTransform;
  window._openDollhouseForPreview = function() { if (hasDollhouseFeature) openDollhouse(true); };
  window._closeDollhouseForPreview = function() {
    if (!dhOverlay) return;
    dhOverlay.classList.add('is-hidden');
    document.body.classList.remove('dollhouse-active');
    if (dhOpenBtn && hasDollhouseFeature) dhOpenBtn.classList.remove('is-hidden');
  };
  window._syncDollhouseRepair = syncDollhouseRepairState;

  // Сворачивание и разворачивание мини-карты
  var mapOpenBtn = document.getElementById('mini-map-toggle-btn');
  var mapWrapper = document.getElementById('mini-map-wrapper');
  var mapCloseBtn = document.getElementById('mini-map-close-btn');

  if (mapOpenBtn && mapWrapper && mapCloseBtn) {
    var isUiPreview = window.location.search.indexOf('uiPreview=1') !== -1;
    var isMobileDevice = document.body.classList.contains('mobile');
    var shouldOpenMap = isUiPreview || (ENABLE_MINIMAP && (isMobileDevice ? MINIMAP_OPEN_MOBILE : MINIMAP_OPEN_DESKTOP));
    if (shouldOpenMap || !ENABLE_MINIMAP_HINT || suppressAllHints) {
      if (shouldOpenMap) {
        mapOpenBtn.classList.add('hidden-state');
        mapWrapper.classList.add('active-state');
        setTimeout(centerMapOnActivePoint, 30);
      }
      if (mapHintBox) mapHintBox.style.display = 'none';
    } else if (ENABLE_MINIMAP && mapHintBox) {
      requestAnimationFrame(function() {
        requestAnimationFrame(function() {
          if (!mapHintBox.classList.contains('is-dismissed')) {
            mapHintBox.classList.add('is-visible');
          }
        });
      });
    }

 mapOpenBtn.addEventListener('click', function(event) {
   event.stopPropagation();
   mapOpenBtn.classList.add('hidden-state');
   mapWrapper.classList.add('active-state');
   if (dhOpenBtn) dhOpenBtn.classList.add('hidden-state');
   setTimeout(centerMapOnActivePoint, 20);
      if (mapHintBox && !mapHintBox.classList.contains('is-dismissed')) {
        mapHintBox.classList.remove('is-visible');
        mapHintBox.classList.add('is-dismissed');
      }
    });

    mapCloseBtn.addEventListener('click', function(event) {
      event.stopPropagation();
      mapWrapper.classList.remove('active-state');
      mapOpenBtn.classList.remove('hidden-state');
      if (dhOpenBtn && hasDollhouseFeature && (!dhOverlay || dhOverlay.classList.contains('is-hidden'))) {
        dhOpenBtn.classList.remove('hidden-state');
      }
    });
  }

  // Полноэкранный режим (отображается только при встраивании тура через iframe на сайт)
  var fsBtn = document.getElementById('fullscreen-toggle-btn');
  if (fsBtn) {
    if (!ENABLE_FULLSCREEN || !isInIframe) {
      fsBtn.classList.add('is-hidden');
    } else {
      fsBtn.classList.remove('is-hidden');
      var isPseudoFs = false;
      var syncFsState = function() {
        var active = Boolean(document.fullscreenElement || document.webkitFullscreenElement || isPseudoFs);
        fsBtn.classList.toggle('is-fullscreen', active);
        fsBtn.title = active ? 'Свернуть из полного экрана' : 'На полный экран';
      };
      var togglePseudoFs = function(forceState) {
        isPseudoFs = typeof forceState === 'boolean' ? forceState : !isPseudoFs;
        syncFsState();
        if (window.parent && window.parent !== window) {
          window.parent.postMessage({ type: 'wolftour:fullscreen', active: isPseudoFs }, '*');
        }
      };
      fsBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        var docEl = document.documentElement;
        var fsEl = document.fullscreenElement || document.webkitFullscreenElement;
        if (fsEl) {
          var exit = document.exitFullscreen || document.webkitExitFullscreen;
          if (exit) exit.call(document).catch(function() { togglePseudoFs(false); });
        } else if (isPseudoFs) {
          togglePseudoFs(false);
        } else {
          var req = docEl.requestFullscreen || docEl.webkitRequestFullscreen;
          if (req) {
            req.call(docEl).catch(function() { togglePseudoFs(true); });
          } else {
            togglePseudoFs(true);
          }
        }
      });
      document.addEventListener('fullscreenchange', syncFsState);
      document.addEventListener('webkitfullscreenchange', syncFsState);
    }
  }

  // Гироскоп с привязкой к точке старта (управляется через ENABLE_GYROSCOPE)
  var gyroBtn = document.getElementById('gyroscope-toggle-btn');
  if (gyroBtn) {
    var gyroSupported = WolfTour.GyroscopeController && WolfTour.GyroscopeController.isSupported();
    if (!ENABLE_GYROSCOPE || !gyroSupported) {
      gyroBtn.classList.add('is-hidden');
    } else {
      gyroBtn.classList.remove('is-hidden');
      var gyroCtrl = viewer.gyroscope();
      gyroCtrl.addEventListener('change', function(active) {
        gyroBtn.classList.toggle('is-active', active);
        gyroBtn.title = active ? 'Выключить гироскоп' : 'Управление гироскопом';
      });
      gyroBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        gyroCtrl.toggle().then(function(ok) {
          if (!ok) {
            alert('Разрешите доступ к датчикам движения в настройках браузера (работает только по HTTPS).');
          }
        });
      });
    }
  }

  // Режим VR-очков (кнопка появляется только при открытии тура в браузере VR-шлема)
  var vrBtn = document.getElementById('vr-toggle-btn');
  var xrCtrl = viewer.xr ? viewer.xr() : null;
  var syncVrSpritesForCurrentScene = function() {
    if (!xrCtrl || !xrCtrl.isPresenting()) return;
    var curRaw = viewer.scene();
    var activeWrap = null;
    for (var i = 0; i < scenes.length; i++) {
      if (scenes.at(i).scene === curRaw) { activeWrap = scenes.at(i); break; }
    }
    var hotspotsList = [];
    if (activeWrap && activeWrap.data && Array.isArray(activeWrap.data.linkHotspots)) {
      activeWrap.data.linkHotspots.forEach(function(hp) {
        hotspotsList.push({
          yaw: hp.yaw,
          pitch: hp.pitch,
          onSelect: function() {
            var nextSc = findSceneById(hp.target);
            if (nextSc) switchScene(nextSc, KEEP_VIEW_ANGLE);
          }
        });
      });
    }

    var planPts = new Array();
    if (ENABLE_MINIMAP && Array.isArray(data.scenes)) {
      data.scenes.forEach(function(sc) {
        if (sc.name && sc.name.endsWith('_REPAIR')) return;
        if (sc.mapCoords && sc.mapCoords.left && sc.mapCoords.top) {
          var pairObj = getScenePair(findSceneById(sc.id));
          planPts.push({
            id: sc.id,
            repairId: (pairObj && pairObj.repair && pairObj.repair.data) ? pairObj.repair.data.id : '',
            leftPct: parseFloat(sc.mapCoords.left) || 50,
            topPct: parseFloat(sc.mapCoords.top) || 50
          });
        }
      });
    }
    var curFloorObj = floorsList.find(function(f) { return String(f.id) === String(activeFloorId); }) || floorsList.at(0);
    var planBaseName = getFloorPlanBase(curFloorObj);
    var planSrcUrl = resolvedPlanUrls[planBaseName] || ('img/' + planBaseName + '.jpg' + mediaVerTail);
    var activeIdNow = (activeWrap && activeWrap.data) ? activeWrap.data.id : '';

    xrCtrl.configure({
      hotspots: hotspotsList,
      planPoints: planPts,
      planUrl: planSrcUrl,
      activeSceneId: activeIdNow,
      radarOffsetDeg: RADAR_ANGLE_OFFSET,
      hasRepair: Boolean(ENABLE_REPAIR_SWITCH && hasAnyRepairScenes),
      isRepair: Boolean(isWhiteStyle),
      onToggleRepair: function() {
        isWhiteStyle = !isWhiteStyle;
        if (finishToggleInput) finishToggleInput.checked = isWhiteStyle;
        var nowRaw = viewer.scene();
        for (var j = 0; j < scenes.length; j++) {
          if (scenes.at(j).scene === nowRaw) { switchScene(scenes.at(j), true); break; }
        }
      },
      onSelectScene: function(targetId) {
        var nextSc = findSceneById(targetId);
        if (nextSc) switchScene(nextSc, KEEP_VIEW_ANGLE);
      }
    });
  };

  if (vrBtn && xrCtrl && WolfTour.WebXRController) {
    WolfTour.WebXRController.isSupported().then(function(supported) {
      if (!supported) return;
      vrBtn.classList.remove('is-hidden');
      if (gyroBtn) gyroBtn.classList.add('is-hidden'); // В VR-очках гироскоп не нужен
      xrCtrl.addEventListener('change', function(active) {
        if (active) {
          if (typeof stopTvAutoShow === 'function') stopTvAutoShow();
          if (typeof tvIdleTimer !== 'undefined') clearTimeout(tvIdleTimer);
          if (isSliderModeActive) setRepairCompareMode('switch', true);
          syncVrSpritesForCurrentScene();
        } else if (typeof resetTvIdleTimer === 'function') {
          resetTvIdleTimer();
        }
      });
      viewer.addEventListener('sceneChange', syncVrSpritesForCurrentScene);
      vrBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        xrCtrl.enter();
      });
    });
  }

  var forceRepairModeForAuto = function() {
    var hasRepair = scenes.some(function(s) { return /_REPAIR$/i.test(s.data.name || ''); });
    if (!hasRepair || !ENABLE_REPAIR_SWITCH) return;
    if (isSliderModeActive) {
      if (typeof window._wolfAnimateSliderToZero === 'function') window._wolfAnimateSliderToZero();
    } else if (!isWhiteStyle) {
      isWhiteStyle = true;
      if (finishToggleInput) finishToggleInput.checked = true;
      if (hintBox && !hintBox.classList.contains('is-dismissed')) {
        hintBox.classList.remove('is-visible');
        hintBox.classList.add('is-dismissed');
      }
      if (typeof setMiniMapPlan === 'function') setMiniMapPlan('plan_REPAIR');
      var curRaw = viewer.scene();
      for (var i = 0; i < scenes.length; i++) {
        if (scenes.at(i).scene === curRaw) { switchScene(scenes.at(i), true); break; }
      }
    }
  };

  var isAutoGuideRunning = false;
  var agWrap = document.getElementById('audio-guide-controls');
  var agBtn = document.getElementById('audio-guide-btn');
  var agBtnLabel = document.getElementById('audio-guide-btn-label');
  var agTextBtn = document.getElementById('audio-guide-text-btn');
  var agSubBox = document.getElementById('audio-guide-subtitles');
  var agLockEl = document.getElementById('guide-screen-lock');

  if (agWrap && agBtn) {
    if (!ENABLE_AUDIO_GUIDE) {
      agWrap.classList.add('is-hidden');
    } else {
      agWrap.classList.remove('is-hidden');
      if ((fsBtn && !fsBtn.classList.contains('is-hidden')) || (gyroBtn && !gyroBtn.classList.contains('is-hidden'))) {
        agWrap.classList.add('has-side-btn');
      }

      var agPlayer = new Audio();
      agPlayer.preload = 'auto';
      var agShowText = false;
      var agWelcomePlayed = false;
      var agGoodbyePlayed = false;
      var agStepTimer = null;
      var agCamRaf = null;
      var agBlobCache = {};
      var agPreloadStarted = false;
      var agKeepAliveCtx = null;

      var startAudioKeepAlive = function() {
        try {
          var Ctx = window.AudioContext || window.webkitAudioContext;
          if (!Ctx) return;
          if (!agKeepAliveCtx) {
            agKeepAliveCtx = new Ctx();
            var osc = agKeepAliveCtx.createOscillator();
            var gain = agKeepAliveCtx.createGain();
            osc.type = 'sine';
            osc.frequency.value = 40;
            gain.gain.value = 0.0001;
            osc.connect(gain);
            gain.connect(agKeepAliveCtx.destination);
            osc.start();
          }
          if (agKeepAliveCtx.state === 'suspended') {
            agKeepAliveCtx.resume();
          }
        } catch (e) {}
      };

      var stopAudioKeepAlive = function() {
        try {
          if (agKeepAliveCtx && agKeepAliveCtx.state === 'running') {
            agKeepAliveCtx.suspend();
          }
        } catch (e) {}
      };

      var getCachedAudioUrl = function(src) {
        return (src && agBlobCache[src]) ? agBlobCache[src] : src;
      };

      var preloadAllGuideAudio = function() {
        if (agPreloadStarted) return;
        agPreloadStarted = true;
        var urls = [];
        var addUrl = function(u) {
          if (u && urls.indexOf(u) === -1) urls.push(u);
        };
        addUrl(data.audioWelcome);
        addUrl(data.audioGoodbye);
        (data.audioGuideRoute || []).forEach(function(st) {
          addUrl(st.audio);
          (st.views || []).forEach(function(v) { addUrl(v.audio); });
        });
        urls.forEach(function(u) {
          fetch(u).then(function(r) {
            return r.ok ? r.blob() : null;
          }).then(function(blob) {
            if (blob) agBlobCache[u] = URL.createObjectURL(blob);
          }).catch(function() {});
        });
      };

      var findRouteStartIndex = function(route) {
        var curRaw = viewer.scene();
        var curData = null;
        for (var i = 0; i < scenes.length; i++) {
          if (scenes.at(i).scene === curRaw) { curData = scenes.at(i).data; break; }
        }
        if (!curData) return 0;
        var curBase = String(curData.name || '').replace(/_REPAIR$/i, '');
        for (var j = 0; j < route.length; j++) {
          if (route.at(j).sceneId === curData.id) return j;
          var rSc = findSceneById(route.at(j).sceneId);
          if (rSc && rSc.data && String(rSc.data.name || '').replace(/_REPAIR$/i, '') === curBase) {
            return j;
          }
        }
        return 0;
      };

      var setSubtitlesText = function(txt) {
        if (!agSubBox) return;
        agSubBox.textContent = String(txt || '').replace(/\+/g, '').trim();
        if (isAutoGuideRunning && agShowText && agSubBox.textContent) agSubBox.classList.remove('is-hidden');
        else agSubBox.classList.add('is-hidden');
      };

      var calcTurnDurationMs = function(fromYaw, toYaw, fromPitch, toPitch, fromFov, toFov) {
        var dY = toYaw - fromYaw;
        while (dY > Math.PI) dY -= Math.PI * 2;
        while (dY < -Math.PI) dY += Math.PI * 2;
        var dP = ((toPitch || 0) - (fromPitch || 0)) * 2.5;
        var dF = (toFov != null && fromFov != null) ? (toFov - fromFov) : 0;
        var angle = Math.hypot(dY, dP, dF);
        var circleMs = Math.max(4, Number(AUDIO_GUIDE_CIRCLE_SEC) || 60) * 1000;
        return Math.max(600, Math.round((angle / (Math.PI * 2)) * circleMs));
      };

      var animateGuideCam = function(yaw, pitch, fov, onArrived, onFullyDone, triggerEarlyMs) {
        if (agCamRaf) cancelAnimationFrame(agCamRaf);
        var v = viewer.view();
        if (!v) {
          if (onArrived) onArrived();
          if (onFullyDone) onFullyDone();
          return 0;
        }
        var sY = v.yaw(), sP = v.pitch(), sF = v.fov();
        var eF = (fov != null && !isNaN(fov)) ? fov : sF;
        var dY = yaw - sY;
        while (dY > Math.PI) dY -= Math.PI * 2;
        while (dY < -Math.PI) dY += Math.PI * 2;
        var dP = pitch - sP;
        var dF = eF - sF;
        var durMs = Math.round(calcTurnDurationMs(sY, yaw, sP, pitch, sF, eF) * 1.15);
        var arrivedFired = false;
        var t0 = null;
        var smoothCruise = function(p) {
          var rIn = 0.12;
          var rOut = 0.35;
          var norm = 1 - 0.5 * rIn - 0.5 * rOut;
          if (p <= rIn) {
            return (0.5 * p * p / rIn) / norm;
          }
          if (p >= 1 - rOut) {
            var q = (1 - p) / rOut;
            return 1 - (0.5 * rOut * q * q) / norm;
          }
          return (p - 0.5 * rIn) / norm;
        };
        var triggerRatio = triggerEarlyMs ? 0.74 : 1.0;
        var step = function(ts) {
          if (!isAutoGuideRunning) { agCamRaf = null; return; }
          if (!t0) t0 = ts;
          var elapsed = ts - t0;
          var p = Math.min(1, elapsed / durMs);
          var ease = smoothCruise(p);
          v.setParameters({ yaw: sY + dY * ease, pitch: sP + dP * ease, fov: sF + dF * ease });
          viewer._dirty = true;
          if (!arrivedFired && p >= triggerRatio) {
            arrivedFired = true;
            if (onArrived) onArrived();
          }
          if (p < 1) {
            agCamRaf = requestAnimationFrame(step);
          } else {
            agCamRaf = null;
            if (!arrivedFired && onArrived) onArrived();
            if (onFullyDone) onFullyDone();
          }
        };
        agCamRaf = requestAnimationFrame(step);
        return durMs;
      };

      var agCueTimers = [];
      var clearCueTimers = function() {
        agCueTimers.forEach(function(id) { clearTimeout(id); });
        agCueTimers = [];
      };

      var getScenePauseMs = function() {
        return Math.max(0, (Number(AUDIO_GUIDE_SCENE_PAUSE_SEC) || 0) * 1000);
      };

      var runCuesSequentially = function(cues, fallbackStepAudio, onAllDone) {
        clearCueTimers();
        if (!cues || !cues.length) {
          if (onAllDone) onAllDone();
          return;
        }

        var hasPerCueAudio = cues.some(function(c) { return Boolean(c && c.audio); });
        var stepAudioFinished = hasPerCueAudio || !fallbackStepAudio;
        var cuesFinished = false;

        var tryFinishStep = function() {
          if (stepAudioFinished && cuesFinished && isAutoGuideRunning && onAllDone) {
            onAllDone();
          }
        };

        var playSingleTrack = function(src, doneCb) {
          if (!src) { if (doneCb) doneCb(); return; }
          agPlayer.onended = null;
          agPlayer.src = getCachedAudioUrl(src);
          agPlayer.onended = function() {
            agPlayer.onended = null;
            if (doneCb) doneCb();
          };
          agPlayer.play().catch(function() {
            if (doneCb) doneCb();
          });
        };

        var startLiveCameraDrift = function(nextHintYaw, estDurationMs) {
          var v = viewer.view();
          if (!v) return function() {};
          var baseYaw = v.yaw();
          var baseFov = v.fov();
          var driftDir = 1;
          if (typeof nextHintYaw === 'number') {
            var diff = nextHintYaw - baseYaw;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            if (Math.abs(diff) > 0.02) driftDir = diff > 0 ? 1 : -1;
          }
          var maxYawDrift = 0.026 * driftDir;
          var safeZoom = Math.max(0, Math.min(0.04, baseFov * 0.032, baseFov - 0.45));
          var cycleMs = 9000;
          var driftStart = null;
          var stopped = false;

          var tick = function(ts) {
            if (!isAutoGuideRunning || stopped) return;
            if (!driftStart) driftStart = ts;
            var elapsed = ts - driftStart;
            var ease = 0.5 - 0.5 * Math.cos((Math.PI * 2 * elapsed) / cycleMs);
            var curV = viewer.view();
            if (curV) {
              curV.setYaw(baseYaw + maxYawDrift * ease);
              curV.setFov(baseFov - safeZoom * ease);
              viewer._dirty = true;
            }
            agCamRaf = requestAnimationFrame(tick);
          };
          agCamRaf = requestAnimationFrame(tick);

          return function() {
            stopped = true;
            if (agCamRaf) { cancelAnimationFrame(agCamRaf); agCamRaf = null; }
          };
        };

        var playCueAt = function(ci) {
          if (!isAutoGuideRunning) return;
          if (ci >= cues.length) {
            cuesFinished = true;
            tryFinishStep();
            return;
          }
          var c = cues.at(ci);
          var nextCue = cues.at(ci + 1);
          var nextYaw = (nextCue && typeof nextCue.yaw === 'number') ? nextCue.yaw : null;
          var fallbackReadMs = Math.max(2000, Math.round((String(c.text || '').trim().length / 14) * 1000));
          var stopDrift = null;

          var onSpeechStart = function() {
            if (!isAutoGuideRunning) return;
            setSubtitlesText(c.text || '');

            if (c.audio) {
              playSingleTrack(c.audio, function() {
                if (stopDrift) stopDrift();
                if (!isAutoGuideRunning) return;
                setSubtitlesText('');
                playCueAt(ci + 1);
              });
            } else {
              if (ci === 0 && !hasPerCueAudio && fallbackStepAudio) {
                playSingleTrack(fallbackStepAudio, function() {
                  stepAudioFinished = true;
                  tryFinishStep();
                });
              }
              var tid = setTimeout(function() {
                if (stopDrift) stopDrift();
                setSubtitlesText('');
                playCueAt(ci + 1);
              }, fallbackReadMs);
              agCueTimers.push(tid);
            }
          };

          var onCamFullyArrived = function() {
            if (!isAutoGuideRunning) return;
            stopDrift = startLiveCameraDrift(nextYaw, fallbackReadMs);
          };

          setSubtitlesText('');
          animateGuideCam(c.yaw, c.pitch, c.fov, onSpeechStart, onCamFullyArrived, 450);
        };

        playCueAt(0);
      };

      var stopAutoGuide = function(playFarewell) {
        isAutoGuideRunning = false;
        stopAudioKeepAlive();
        clearTimeout(agStepTimer);
        clearCueTimers();
        if (agCamRaf) { cancelAnimationFrame(agCamRaf); agCamRaf = null; }
        agPlayer.onended = null;
        agPlayer.onloadedmetadata = null;
        agPlayer.pause();
        agBtn.classList.remove('is-playing');
        if (agBtnLabel) agBtnLabel.textContent = 'Гид';
        agBtn.title = 'Включить экскурсию с гидом';
        if (agTextBtn) agTextBtn.classList.add('is-hidden');
        if (agLockEl) agLockEl.classList.add('is-hidden');
        document.body.classList.remove('autoguide-active');
        document.body.classList.remove('autoguide-farewell');
        setSubtitlesText('');

        if (playFarewell && !agGoodbyePlayed && (data.audioGoodbye || data.audioGoodbyeText)) {
          agGoodbyePlayed = true;
          document.body.classList.add('autoguide-farewell');
          var finishFarewell = function() {
            if (agSubBox) agSubBox.classList.add('is-hidden');
            document.body.classList.remove('autoguide-farewell');
          };
          agStepTimer = setTimeout(function() {
            var byeText = String(data.audioGoodbyeText || '').trim();
            if (agShowText && byeText && agSubBox) {
              agSubBox.textContent = byeText;
              agSubBox.classList.remove('is-hidden');
            }
            if (data.audioGoodbye) {
              agPlayer.src = getCachedAudioUrl(data.audioGoodbye);
              agPlayer.onended = function() {
                agPlayer.onended = null;
                finishFarewell();
              };
              agPlayer.play().catch(finishFarewell);
            } else if (byeText) {
              agStepTimer = setTimeout(finishFarewell, Math.max(2500, byeText.length * 70));
            } else {
              finishFarewell();
            }
          }, getScenePauseMs());
        }
      };

      var playGuideStep = function(idx) {
        if (!isAutoGuideRunning) return;
        var route = Array.isArray(data.audioGuideRoute) ? data.audioGuideRoute : [];
        if (!route.length) { stopAutoGuide(false); return; }
        var safeIdx = idx % route.length;

        var step = route.at(safeIdx);
        var target = findSceneById(step.sceneId);
        if (target && viewer.scene() !== target.scene) switchScene(target, true);

        var cues = Array.isArray(step.views) ? step.views : [];
        var nextAfterScenePause = function() {
          clearCueTimers();
          setSubtitlesText('');
          if (!isAutoGuideRunning) return;
          agStepTimer = setTimeout(function() { playGuideStep((safeIdx + 1) % route.length); }, getScenePauseMs());
        };

        if (cues.length) {
          runCuesSequentially(cues, step.audio || '', nextAfterScenePause);
        } else {
          var fallbackTxt = String(step.text || '').trim();
          setSubtitlesText(fallbackTxt);
          if (step.audio) {
            agPlayer.src = getCachedAudioUrl(step.audio);
            agPlayer.onended = function() { agPlayer.onended = null; nextAfterScenePause(); };
            agPlayer.play().catch(function() {
              agStepTimer = setTimeout(nextAfterScenePause, Math.max(2500, fallbackTxt.length * 70));
            });
          } else {
            agStepTimer = setTimeout(nextAfterScenePause, Math.max(2500, fallbackTxt.length * 70));
          }
        }
      };

      if (agTextBtn) {
        agTextBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          agShowText = !agShowText;
          agTextBtn.classList.toggle('is-active', agShowText);
          if (agSubBox) {
            if (agShowText && agSubBox.textContent) agSubBox.classList.remove('is-hidden');
            else agSubBox.classList.add('is-hidden');
          }
        });
      }

      agBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        if (isAutoGuideRunning) { stopAutoGuide(true); return; }
        var route = Array.isArray(data.audioGuideRoute) ? data.audioGuideRoute : [];
        if (!route.length) return;

        isAutoGuideRunning = true;
        startAudioKeepAlive();
        preloadAllGuideAudio();
        clearTimeout(agStepTimer);
        clearCueTimers();
        if (startControlsHint && startControlsHint.classList.contains('is-visible')) {
          startControlsHint.classList.remove('is-visible');
        }
        hideSceneList();
        if (gyroCtrl && typeof gyroCtrl.isActive === 'function' && gyroCtrl.isActive()) {
          gyroCtrl.disable();
        } else if (gyroBtn && gyroBtn.classList.contains('is-active')) {
          gyroBtn.click();
        }
        forceRepairModeForAuto();

        agShowText = true;
        agBtn.classList.add('is-playing');
        if (agBtnLabel) agBtnLabel.textContent = 'Остановить';
        agBtn.title = 'Остановить экскурсию';
        if (agTextBtn) {
          agTextBtn.classList.remove('is-hidden');
          agTextBtn.classList.add('is-active');
        }
        if (agLockEl) agLockEl.classList.remove('is-hidden');
        document.body.classList.add('autoguide-active');
        document.querySelectorAll('.info-hotspot.is-open').forEach(function(el) { el.classList.remove('is-open'); });

        var startIdx = findRouteStartIndex(route);
        var welcomeTxt = String(data.audioWelcomeText || '').trim();
        var shouldPlayWelcome = !agWelcomePlayed && (Boolean(data.audioWelcome) || Boolean(welcomeTxt));

        if (shouldPlayWelcome) {
          agWelcomePlayed = true;
          if (data.audioWelcome) {
            setSubtitlesText(welcomeTxt);
            agPlayer.src = getCachedAudioUrl(data.audioWelcome);
            agPlayer.onended = function() {
              agPlayer.onended = null;
              agStepTimer = setTimeout(function() { playGuideStep(startIdx); }, getScenePauseMs());
            };
            agPlayer.play().catch(function() {
              agStepTimer = setTimeout(function() { playGuideStep(startIdx); }, getScenePauseMs());
            });
          } else {
            setSubtitlesText(welcomeTxt);
            var wDurMs = Math.max(2500, welcomeTxt.length * 70);
            agStepTimer = setTimeout(function() {
              if (!isAutoGuideRunning) return;
              agStepTimer = setTimeout(function() { playGuideStep(startIdx); }, getScenePauseMs());
            }, wDurMs);
          }
        } else {
          playGuideStep(startIdx);
        }
      });
    }
  }


  // Логика водяного знака (контакты, компактная смена режима, OBS-демо и обучение)
  var wmBtn = document.querySelector('.custom-wolf-watermark-bottom');
  var wmCard = document.getElementById('wolf-watermark-card');
  var wmClose = document.getElementById('wm-card-close');
  var wmDemoToggleBtn = null;
  var wmDemoPickerEl = null;
  var obsLockEl = document.getElementById('obs-demo-lock');
  if (obsLockEl) stopTouchAndScrollEventPropagation(obsLockEl);

  var updateWmDemoUi = function() {
    if (obsLockEl) obsLockEl.classList.toggle('is-hidden', !isObsDemoActive);
    if (!wmDemoToggleBtn) return;
    if (isObsDemoActive) {
      wmDemoToggleBtn.textContent = '⏹ Остановить';
      wmDemoToggleBtn.classList.add('is-demo-active');
      if (wmDemoPickerEl) wmDemoPickerEl.classList.add('is-hidden');
    } else {
      wmDemoToggleBtn.textContent = '🎬 Демо';
      wmDemoToggleBtn.classList.remove('is-demo-active');
    }
  };

  if (wmCard && !isOnlineModeUrl) {
    var toolsRow = document.createElement('div');
    toolsRow.className = 'wm-tools-row';

    if (ENABLE_REPAIR_SWITCH && hasAnyRepairScenes) {
      wmModeToggleBtn = document.createElement('button');
      wmModeToggleBtn.type = 'button';
      wmModeToggleBtn.id = 'wm-compare-mode-btn';
      wmModeToggleBtn.className = 'wm-mini-btn';
      updateWmModeBtnLabel = function() {
        if (!wmModeToggleBtn) return;
        wmModeToggleBtn.textContent = isSliderModeActive ? '🔘 Тумблер' : '◫ Шторка';
      };
      updateWmModeBtnLabel();
      wmModeToggleBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        setRepairCompareMode(isSliderModeActive ? 'switch' : 'slider', true);
      });
      toolsRow.appendChild(wmModeToggleBtn);
    } else {
      toolsRow.style.gridTemplateColumns = '1fr';
    }

    wmDemoToggleBtn = document.createElement('button');
    wmDemoToggleBtn.type = 'button';
    wmDemoToggleBtn.id = 'wm-obs-demo-btn';
    wmDemoToggleBtn.className = 'wm-mini-btn';
    toolsRow.appendChild(wmDemoToggleBtn);

    var canChooseObsCompare = Boolean(ENABLE_REPAIR_SWITCH && hasAnyRepairScenes);
    if (canChooseObsCompare) {
      wmDemoPickerEl = document.createElement('div');
      wmDemoPickerEl.className = 'wm-demo-picker is-hidden';
      wmDemoPickerEl.innerHTML =
        '<button type="button" class="wm-demo-opt" data-obs-mode="switch">Тумблер</button>' +
        '<button type="button" class="wm-demo-opt" data-obs-mode="slider">Шторка</button>' +
        '<button type="button" class="wm-demo-opt" data-obs-mode="random">Случайный</button>';

      wmDemoPickerEl.querySelectorAll('.wm-demo-opt').forEach(function(optBtn) {
        optBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          var chosen = optBtn.getAttribute('data-obs-mode') || 'random';
          if (typeof window._wolfStartObsDemo === 'function') window._wolfStartObsDemo(chosen);
        });
      });
    }

    wmDemoToggleBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      if (isObsDemoActive) {
        if (typeof window._wolfStopObsDemo === 'function') window._wolfStopObsDemo();
      } else if (canChooseObsCompare && wmDemoPickerEl) {
        wmDemoPickerEl.classList.toggle('is-hidden');
      } else if (typeof window._wolfStartObsDemo === 'function') {
        window._wolfStartObsDemo('random');
      }
    });

    var tutBtnAnchor = document.getElementById('wm-open-tutorial-btn');
    if (tutBtnAnchor) {
      wmCard.insertBefore(toolsRow, tutBtnAnchor);
      if (wmDemoPickerEl) wmCard.insertBefore(wmDemoPickerEl, tutBtnAnchor);
    } else {
      wmCard.appendChild(toolsRow);
      if (wmDemoPickerEl) wmCard.appendChild(wmDemoPickerEl);
    }
    updateWmDemoUi();
  }
  if (wmBtn) {
    wmBtn.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      if (wmCard) wmCard.classList.toggle('is-hidden');
    });
  }
  if (wmCard) {
    stopTouchAndScrollEventPropagation(wmCard);
    wmCard.addEventListener('pointerdown', function(e) { e.stopPropagation(); });
  }
  var wmEmailEl = document.getElementById('wm-card-email');
  if (wmEmailEl) {
    wmEmailEl.addEventListener('click', function(e) {
      var mailTxt = (wmEmailEl.textContent || '').trim();
      if (!mailTxt) return;
      e.preventDefault();
      e.stopPropagation();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(mailTxt).catch(function() {});
      } else {
        var ta = document.createElement('textarea');
        ta.value = mailTxt;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (err) {}
        document.body.removeChild(ta);
      }
      var oldToast = document.querySelector('.wm-copy-toast');
      if (oldToast) oldToast.remove();
      var rect = wmEmailEl.getBoundingClientRect();
      var cx = (e.clientX && e.clientX > 0) ? e.clientX : (rect.left + rect.width * 0.5);
      var cy = (e.clientY && e.clientY > 0) ? e.clientY : rect.top;
      var toast = document.createElement('div');
      toast.className = 'wm-copy-toast';
      toast.textContent = '✓ Скопировано';
      toast.style.left = cx + 'px';
      toast.style.top = cy + 'px';
      document.body.appendChild(toast);
      setTimeout(function() { if (toast.parentNode) toast.remove(); }, 1450);
    });
  }
  if (wmClose && wmCard) {
    wmClose.addEventListener('click', function(e) {
      e.stopPropagation();
      wmCard.classList.add('is-hidden');
    });
  }

  // =========================================================================
  // РАЗВЁРНУТОЕ ПОШАГОВОЕ ОБУЧЕНИЕ ПО ТУРУ (С АВТООПРЕДЕЛЕНИЕМ ФУНКЦИЙ)
  // =========================================================================
  var openTutBtn = document.getElementById('wm-open-tutorial-btn');
  var tutModal = document.getElementById('tour-tutorial-modal');
  var tutCloseBtn = document.getElementById('tut-close-btn');
  var tutCounterEl = document.getElementById('tut-step-counter');
  var tutVisualEl = document.getElementById('tut-step-visual');
  var tutTitleEl = document.getElementById('tut-step-title');
  var tutDescEl = document.getElementById('tut-step-desc');
  var tutDotsEl = document.getElementById('tut-step-dots');
  var tutPrevBtn = document.getElementById('tut-prev-btn');
  var tutNextBtn = document.getElementById('tut-next-btn');

  if (openTutBtn && tutModal) {
    stopTouchAndScrollEventPropagation(tutModal);
    var tutSteps = [];
    var tutIndex = 0;

    var tutCustomMap = (data && data.tutorialCustom && typeof data.tutorialCustom === 'object') ? data.tutorialCustom : {};
    var applyTutCustom = function(step) {
      var ov = tutCustomMap[step.id];
      if (ov) {
        if (typeof ov.title === 'string' && ov.title.trim()) step.title = ov.title.trim();
        if (typeof ov.desc === 'string' && ov.desc.trim()) step.desc = ov.desc.trim();
      }
      return step;
    };

    var buildTutorialSteps = function(forceAllForEditor) {
      var steps = [];
      var isMob = document.body.classList.contains('mobile') || document.body.classList.contains('touch');
      var hasInfoSpots = (data.scenes || []).some(function(s) {
        return Array.isArray(s.infoHotspots) && s.infoHotspots.length > 0;
      });
      var hasMenuLinks = document.querySelectorAll('#sceneList .scenes a[href]').length > 0;
      var hasRepairScenes = (data.scenes || []).some(function(s) {
        return /_REPAIR$/i.test(s.name || '');
      });
      var hasGuideRoute = Array.isArray(data.audioGuideRoute) && data.audioGuideRoute.length > 0;
      var gyroOk = Boolean(ENABLE_GYROSCOPE && WolfTour.GyroscopeController && WolfTour.GyroscopeController.isSupported());

      // 1. Обзор и масштаб (ПК vs Смартфон/планшет)
      if (isMob && !forceAllForEditor) {
        steps.push(applyTutCustom({
          id: 'look_mobile',
          title: 'Обзор 360° и приближение',
          desc: 'Проводите пальцем по экрану в любую сторону, чтобы осмотреть комнату вокруг. Сведите или разведите два пальца, чтобы приблизить или отдалить детали интерьера.',
          visual:
            '<div class="tut-vis-icon-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8l-3 3 3 3"/><path d="M19 8l3 3-3 3"/><path d="M9 12V7a1.5 1.5 0 0 1 3 0v3h3.5a1.5 1.5 0 0 1 1.5 1.5v3.5a4 4 0 0 1-4 4h-2a4 4 0 0 1-3.5-2.1L6 14.5a1.3 1.3 0 0 1 1.8-1.7L9 13.5"/></svg></div>' +
            '<div class="tut-vis-icon-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg></div>'
        }));
      } else {
        steps.push(applyTutCustom({
          id: 'look_desktop',
          title: 'Обзор 360° и масштаб камерой',
          desc: 'Зажмите левую кнопку мыши и двигайте курсор, чтобы свободно вращать камеру на 360°. Крутите колёсико мыши, чтобы приблизить материалы отделки или расширить угол обзора.',
          visual:
            '<div class="tut-vis-icon-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9l-3 3 3 3"/><path d="M19 9l3 3-3 3"/><rect x="8" y="4" width="8" height="16" rx="4"/><line x1="12" y1="8" x2="12" y2="11"/></svg></div>' +
            '<div class="tut-vis-icon-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg></div>'
        }));
        if (forceAllForEditor) {
          steps.push(applyTutCustom({
            id: 'look_mobile',
            title: 'Обзор 360° и приближение (Смартфон)',
            desc: 'Проводите пальцем по экрану в любую сторону, чтобы осмотреть комнату вокруг. Сведите или разведите два пальца, чтобы приблизить или отдалить детали интерьера.',
            visual:
              '<div class="tut-vis-icon-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8l-3 3 3 3"/><path d="M19 8l3 3-3 3"/><path d="M9 12V7a1.5 1.5 0 0 1 3 0v3h3.5a1.5 1.5 0 0 1 1.5 1.5v3.5a4 4 0 0 1-4 4h-2a4 4 0 0 1-3.5-2.1L6 14.5a1.3 1.3 0 0 1 1.8-1.7L9 13.5"/></svg></div>' +
              '<div class="tut-vis-icon-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg></div>'
          }));
        }
      }

      // 2. Стрелки перехода и инфо-точки
      var firstInfoIcon = '';
      if (hasInfoSpots || forceAllForEditor) {
        for (var si = 0; si < data.scenes.length; si++) {
          var ih = data.scenes.at(si).infoHotspots;
          if (ih && ih.length && ih.at(0).icon) { firstInfoIcon = ih.at(0).icon; break; }
        }
        if (!firstInfoIcon && forceAllForEditor) firstInfoIcon = 'img/info.png';
      }
      steps.push(applyTutCustom({
        id: 'hotspots',
        title: hasInfoSpots ? 'Переходы и инфо-значки' : 'Перемещение между комнатами',
        desc: hasInfoSpots
          ? 'Нажимайте на стрелки на полу, чтобы переходить в соседние помещения. Нажимайте на информационные значки в интерьере, чтобы открыть описание или ссылку.'
          : 'Нажимайте на круглые стрелки на полу панорамы, чтобы плавно перемещаться из одной комнаты в другую.',
        visual:
          '<img src="img/link.png" class="tut-vis-img" style="width:68px;height:68px;" alt="Стрелка перехода">' +
          (firstInfoIcon ? '<img src="' + firstInfoIcon + '" class="tut-vis-img" style="width:54px;height:54px;" alt="Инфо-значок">' : '')
      }));

      // 3. Сравнение отделки (единый шаг для шторки и iOS-тумблера)
      if ((ENABLE_REPAIR_SWITCH && hasRepairScenes) || forceAllForEditor) {
        steps.push(applyTutCustom({
          id: 'compare_repair',
          title: 'Сравнение отделки «До / После»',
          desc: 'Сравнивайте квартиру без отделки и с готовым ремонтом с помощью шторки на экране или тумблера в левом верхнем углу. Сменить вид переключателя можно в меню логотипа в правом нижнем углу.',
          visual:
            '<div class="tut-vis-icon-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="3" x2="12" y2="21"/><polyline points="8 8 4 12 8 16"/><polyline points="16 8 20 12 16 16"/></svg></div>' +
            '<div class="tut-vis-icon-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="10" rx="5"/><circle cx="17" cy="12" r="3"/></svg></div>'
        }));
      }

      // 4. Мини-карта планировки
      if (ENABLE_MINIMAP || forceAllForEditor) {
        var planSrc = (mapImageEl && mapImageEl.getAttribute('src')) ? mapImageEl.getAttribute('src') : 'img/plan.jpg';
        var floorNote = (floorsList && floorsList.length > 1)
          ? ' В верхней части карты можно переключать этажи, а саму схему — перетаскивать пальцем или мышью.'
          : '';
        steps.push(applyTutCustom({
          id: 'minimap',
          title: 'Навигация по планировке',
          desc: 'Нажмите кнопку «Планировка» в левом нижнем углу. Синие точки позволяют мгновенно перейти в любую комнату, а красный луч-радар показывает направление вашего взгляда.' + floorNote,
          visual: '<img src="' + planSrc + '" class="tut-vis-img" alt="Схема планировки">'
        }));
      }

      // 5. Выезжающее меню других квартир
      if (hasMenuLinks || forceAllForEditor) {
        steps.push(applyTutCustom({
          id: 'menu',
          title: 'Меню выбора других планировок',
          desc: 'Нажмите на синюю кнопку меню в левом верхнем углу экрана, чтобы открыть список других квартир и планировок этого жилого комплекса.',
          visual:
            '<img src="img/expand.png" class="tut-vis-img" style="width:46px;height:46px;background:rgba(0,123,255,0.85);padding:8px;border-radius:8px;" alt="Кнопка меню">' +
            '<div class="tut-vis-demo-pill">☰ Список других квартир</div>'
        }));
      }

      // 6. Гироскоп
      if (gyroOk || forceAllForEditor) {
        steps.push(applyTutCustom({
          id: 'gyroscope',
          title: 'Управление гироскопом',
          desc: 'Нажмите на значок сферы в правой части экрана (на iPhone подтвердите доступ к датчику движения "Разрешить"). Вращайте телефон вокруг себя. Если проект открыт через браузер мессенджера, функция гироскопа может не работать. Откройте проект в новой вкладке вашего браузера',
          visual:
            '<div class="tut-vis-icon-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="9" ry="3.8"/><ellipse cx="12" cy="12" rx="3.8" ry="9"/></svg></div>' +
            '<div class="tut-vis-demo-pill">📱 Поворот экрана в пространстве</div>'
        }));
      }

      // 7. Полноэкранный режим
      if ((ENABLE_FULLSCREEN && isInIframe) || forceAllForEditor) {
        steps.push(applyTutCustom({
          id: 'fullscreen',
          title: 'Полноэкранный режим',
          desc: 'Нажмите на кнопку расширения экрана в правом нижнем углу, чтобы развернуть 3D-тур на весь экран вашего устройства.',
          visual:
            '<div class="tut-vis-icon-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg></div>' +
            '<div class="tut-vis-demo-pill">⛶ Развернуть на весь экран</div>'
        }));
      }

      // 8. АвтоГид (если включён и задан маршрут)
      if ((ENABLE_AUDIO_GUIDE && hasGuideRoute) || forceAllForEditor) {
        steps.push(applyTutCustom({
          id: 'audioguide',
          title: 'АвтоГид — голосовая экскурсия',
          desc: 'Нажмите кнопку с диктором в правом нижнем углу, чтобы запустить автоматическую экскурсию с озвучкой, плавным обзором комнат и субтитрами.',
          visual:
            '<div class="tut-vis-icon-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="4"/><path d="M2 20c0-3.3 3.1-6 7-6s7 2.7 7 6"/><path d="M17.5 8.5a4.5 4.5 0 0 1 0 5"/><path d="M20.2 6a8 8 0 0 1 0 10"/></svg></div>' +
            '<div class="tut-vis-demo-pill">🎧 Экскурсия с озвучкой и текстом</div>'
        }));
      }

      var savedOrder = (data && Array.isArray(data.tutorialOrder)) ? data.tutorialOrder : [];
      if (savedOrder.length) {
        steps.sort(function(a, b) {
          var ia = savedOrder.indexOf(a.id);
          var ib = savedOrder.indexOf(b.id);
          if (ia === -1 && ib === -1) return 0;
          if (ia === -1) return 1;
          if (ib === -1) return -1;
          return ia - ib;
        });
      }

      return steps;
    };

    var renderTutorialStep = function() {
      if (!tutSteps.length) return;
      var st = tutSteps.at(tutIndex);
      if (tutCounterEl) tutCounterEl.textContent = 'Шаг ' + (tutIndex + 1) + ' из ' + tutSteps.length;
      if (tutVisualEl) tutVisualEl.innerHTML = st.visual || '';
      if (tutTitleEl) tutTitleEl.textContent = st.title || '';
      if (tutDescEl) tutDescEl.textContent = st.desc || '';
      if (tutDotsEl) {
        tutDotsEl.innerHTML = tutSteps.map(function(_, idx) {
          return '<span class="tut-dot' + (idx === tutIndex ? ' is-active' : '') + '"></span>';
        }).join('');
      }
      if (tutPrevBtn) tutPrevBtn.disabled = (tutIndex === 0);
      if (tutNextBtn) tutNextBtn.textContent = (tutIndex === tutSteps.length - 1) ? 'Готово ✓' : 'Далее →';
    };

    var closeTutorial = function() {
      tutModal.classList.add('is-hidden');
      tutModal.setAttribute('aria-hidden', 'true');
    };

    openTutBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      if (wmCard) wmCard.classList.add('is-hidden');
      tutSteps = buildTutorialSteps();
      tutIndex = 0;
      renderTutorialStep();
      tutModal.classList.remove('is-hidden');
      tutModal.setAttribute('aria-hidden', 'false');
    });

    if (tutPrevBtn) {
      tutPrevBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        if (tutIndex > 0) { tutIndex--; renderTutorialStep(); }
      });
    }
    if (tutNextBtn) {
      tutNextBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        if (tutIndex < tutSteps.length - 1) { tutIndex++; renderTutorialStep(); }
        else closeTutorial();
      });
    }
    if (tutCloseBtn) {
      tutCloseBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        closeTutorial();
      });
    }

    window._wolfTutorialPreview = {
      getAllSteps: function() { return buildTutorialSteps(true); },
      showStepById: function(stepId, customOverride, orderOverride) {
        if (customOverride) tutCustomMap = customOverride;
        if (Array.isArray(orderOverride) && data) data.tutorialOrder = orderOverride;
        tutSteps = buildTutorialSteps(true);
        var foundIdx = tutSteps.findIndex(function(s) { return s.id === stepId; });
        tutIndex = foundIdx >= 0 ? foundIdx : 0;
        renderTutorialStep();
        tutModal.classList.remove('is-hidden');
        tutModal.setAttribute('aria-hidden', 'false');
      }
    };
  }

  // Тестовый водяной знак поверх панорамы (управляется через ENABLE_DEMO_WATERMARK)
  var demoLayer = document.getElementById('demo-watermark-overlay');
  if (!demoLayer && ENABLE_DEMO_WATERMARK) {
    demoLayer = document.createElement('div');
    demoLayer.id = 'demo-watermark-overlay';
    document.body.appendChild(demoLayer);
  }
  if (demoLayer) {
    if (!ENABLE_DEMO_WATERMARK) {
      demoLayer.style.display = 'none';
    } else {
      demoLayer.className = '';
      var cols = Math.max(2, Math.floor((window.innerWidth - 60) / 360));
      var rows = Math.max(3, Math.round((window.innerHeight - 60) / 190));
      var totalTiles = cols * rows;
      demoLayer.style.cssText = 'position:fixed;inset:0;z-index:30;pointer-events:none;overflow:hidden;display:grid;grid-template-columns:repeat(' + cols + ',1fr);align-content:space-around;justify-items:center;padding:30px;';
      var tilesHtml = '';
      for (var w = 0; w < totalTiles; w++) {
        tilesHtml += '<div style="transform:rotate(-26deg);text-align:center;user-select:none;white-space:nowrap;">' +
          '<div style="font-family:Arial,sans-serif;font-weight:800;font-size:20px;letter-spacing:2px;color:rgba(255,255,255,0.5);text-shadow:0 1px 3px rgba(0,0,0,0.45);">WOLF STUDIO</div>' +
          '<div style="font-family:Arial,sans-serif;font-weight:600;font-size:12px;letter-spacing:3px;color:rgba(255,255,255,0.35);text-shadow:0 1px 2px rgba(0,0,0,0.45);">ТЕСТОВЫЙ ПРОСМОТР</div>' +
          '</div>';
      }
      demoLayer.innerHTML = tilesHtml;
    }
  }

  // Режим автопоказа для ТВ и записи видео (Классический + Имитация человека)
  var tvCfg = (data && data.tvAutoshow) ? data.tvAutoshow : {};
  var activeTvEnabled = typeof tvCfg.enabled === 'boolean' ? tvCfg.enabled : ENABLE_TV_AUTOSHOW;
  var activeTvMode = tvCfg.mode || TV_AUTOSHOW_MODE || 'human';
  var activeTvIdleSec = tvCfg.idleSeconds != null ? tvCfg.idleSeconds : TV_IDLE_SECONDS;
  var activeTvRotSec = tvCfg.rotationSeconds != null ? tvCfg.rotationSeconds : TV_ROTATION_SECONDS;
  var activeTvHumanSec = tvCfg.humanSceneSeconds != null ? tvCfg.humanSceneSeconds : TV_HUMAN_SCENE_SECONDS;
  var activeTvPauseMin = tvCfg.pauseMinSec != null ? tvCfg.pauseMinSec : TV_PAUSE_MIN_SEC;
  var activeTvPauseMax = tvCfg.pauseMaxSec != null ? tvCfg.pauseMaxSec : TV_PAUSE_MAX_SEC;
  var activeTvCursor = typeof tvCfg.showCursor === 'boolean' ? tvCfg.showCursor : TV_SHOW_CURSOR;
  var activeTvBeforeSec = tvCfg.beforeSeconds != null ? tvCfg.beforeSeconds : TV_BEFORE_SECONDS;
  var activeTvSliderPct = tvCfg.sliderAfterPercent != null ? tvCfg.sliderAfterPercent : TV_SLIDER_AFTER_PERCENT;
  var activeTvNextTour = typeof tvCfg.switchToNextTour === 'boolean' ? tvCfg.switchToNextTour : TV_SWITCH_TO_NEXT_TOUR;
  var activeTvHideHotspots = typeof tvCfg.hideHotspots === 'boolean' ? tvCfg.hideHotspots : TV_HIDE_HOTSPOTS;

  if (!isOnlineModeUrl && scenes && scenes.length > 0) {
    var tvIdleTimer = null, tvRafId = null, tvActive = false, tvRunToken = 0;
    var tvQueue = [], tvIndex = 0, tvYawAccum = 0, tvLastTs = 0, tvStartFov = 1.7;
    var TV_IDLE_MS = Math.max(3, Number(activeTvIdleSec) || 20) * 1000;
    var TV_FULL_CIRCLE = Math.PI * 2;
    var TV_YAW_SPEED = (Math.PI * 2) / Math.max(4, Number(activeTvRotSec) || 80);

    // Виртуальный курсор Windows
    var cursorEl = document.getElementById('tv-virtual-cursor');
    if (!cursorEl) {
      cursorEl = document.createElement('div');
      cursorEl.id = 'tv-virtual-cursor';
      cursorEl.innerHTML =
        '<div class="tv-cursor-ripple"></div>' +
        '<svg viewBox="0 0 24 24"><path d="M5.5 2.5L5.5 18.5L9.2 14.9L11.8 20.6L13.7 19.7L11.1 14L16.5 14Z" fill="#ffffff" stroke="#000000" stroke-width="1" stroke-linejoin="miter"/></svg>';
      document.body.appendChild(cursorEl);
    }
    var curPos = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };

    var clampCursor = function(x, y) {
      var maxX = Math.max(24, window.innerWidth - 22);
      var maxY = Math.max(24, window.innerHeight - 24);
      return { x: Math.max(12, Math.min(maxX, x)), y: Math.max(12, Math.min(maxY, y)) };
    };

    var setCursorVisible = function(vis) {
      if (!cursorEl) return;
      if (vis && activeTvCursor && activeTvMode === 'human') {
        curPos.x = window.innerWidth * 0.5;
        curPos.y = window.innerHeight * 0.5;
        cursorEl.style.transform = 'translate3d(' + curPos.x.toFixed(1) + 'px,' + curPos.y.toFixed(1) + 'px,0)';
        cursorEl.classList.add('is-visible');
      } else {
        cursorEl.classList.remove('is-visible');
      }
    };

    var moveCursorTo = function(tx, ty, durMs, token) {
      return new Promise(function(resolve) {
        if (!tvActive || token !== tvRunToken || !activeTvCursor) return resolve();
        var end = clampCursor(tx, ty);
        var sx = curPos.x, sy = curPos.y;
        var t0 = null;
        var step = function(ts) {
          if (!tvActive || token !== tvRunToken) return resolve();
          if (!t0) t0 = ts;
          var p = Math.min(1, (ts - t0) / Math.max(80, durMs));
          var ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          curPos.x = sx + (end.x - sx) * ease;
          curPos.y = sy + (end.y - sy) * ease;
          cursorEl.style.transform = 'translate3d(' + curPos.x.toFixed(1) + 'px,' + curPos.y.toFixed(1) + 'px,0)';
          if (p < 1) requestAnimationFrame(step);
          else resolve();
        };
        requestAnimationFrame(step);
      });
    };

    var pulseCursorClick = function(token) {
      return new Promise(function(resolve) {
        if (!tvActive || token !== tvRunToken) return resolve();
        if (activeTvCursor && cursorEl) {
          cursorEl.classList.remove('is-clicking');
          void cursorEl.offsetWidth;
          cursorEl.classList.add('is-clicking');
        }
        setTimeout(resolve, 260);
      });
    };

    var waitTv = function(ms, token) {
      return new Promise(function(resolve) {
        if (!tvActive || token !== tvRunToken) return resolve();
        setTimeout(resolve, Math.max(0, ms));
      });
    };

    var animateSliderDragForAuto = function(targetRatio, durMs, token, withCursor) {
      return new Promise(function(resolve) {
        if (!tvActive || token !== tvRunToken || !isSliderModeActive) return resolve();
        var startRatio = currentSplitRatio;
        var endRatio = Math.max(0.05, Math.min(0.95, targetRatio));
        if (Math.abs(endRatio - startRatio) < 0.01) {
          if (typeof window._wolfSetSliderRatio === 'function') window._wolfSetSliderRatio(endRatio);
          return resolve();
        }
        var rect = panoElement.getBoundingClientRect();
        var midY = rect.top + rect.height * 0.5;
        if (withCursor && activeTvCursor && cursorEl) {
          cursorEl.classList.add('is-clicking');
          if (compareSliderEl) compareSliderEl.classList.add('is-dragging');
        }
        var t0 = null;
        var step = function(ts) {
          if (!tvActive || token !== tvRunToken) {
            if (cursorEl) cursorEl.classList.remove('is-clicking');
            if (compareSliderEl) compareSliderEl.classList.remove('is-dragging');
            return resolve();
          }
          if (!t0) t0 = ts;
          var p = Math.min(1, (ts - t0) / Math.max(300, durMs));
          var ease = -(Math.cos(Math.PI * p) - 1) / 2;
          var rNow = startRatio + (endRatio - startRatio) * ease;
          if (typeof window._wolfSetSliderRatio === 'function') window._wolfSetSliderRatio(rNow);
          if (withCursor && activeTvCursor && cursorEl) {
            var pos = clampCursor(rect.left + rect.width * rNow, midY);
            curPos.x = pos.x; curPos.y = pos.y;
            cursorEl.style.transform = 'translate3d(' + curPos.x.toFixed(1) + 'px,' + curPos.y.toFixed(1) + 'px,0)';
          }
          if (p < 1) requestAnimationFrame(step);
          else {
            if (cursorEl) cursorEl.classList.remove('is-clicking');
            if (compareSliderEl) compareSliderEl.classList.remove('is-dragging');
            resolve();
          }
        };
        requestAnimationFrame(step);
      });
    };

    var setRepairStateForAuto = function(wantRepair) {
      var hasRepair = scenes.some(function(s) { return /_REPAIR$/i.test(s.data.name || ''); });
      if (!hasRepair || !ENABLE_REPAIR_SWITCH) return;
      if (isSliderModeActive) {
        var afterRatio = Math.max(0.05, Math.min(0.95, (Number(activeTvSliderPct) || 0) / 100));
        var targetRatio = wantRepair ? afterRatio : 0.85;
        if (typeof window._wolfSetSliderRatio === 'function') window._wolfSetSliderRatio(targetRatio);
      } else {
        if (Boolean(isWhiteStyle) !== Boolean(wantRepair)) {
          isWhiteStyle = Boolean(wantRepair);
          if (finishToggleInput) {
            finishToggleInput.checked = isWhiteStyle;
            finishToggleInput.dispatchEvent(new Event('change'));
          }
        }
      }
    };

    var animateHumanCam = function(dYaw, targetPitch, targetFov, durMs, token, dragCursor) {
      return new Promise(function(resolve) {
        var v = viewer.view();
        if (!v || !tvActive || token !== tvRunToken) return resolve();
        var sY = v.yaw(), sP = v.pitch(), sF = v.fov();
        var eP = targetPitch != null ? targetPitch : sP;
        var eF = targetFov != null ? targetFov : sF;
        var angleDist = Math.hypot(dYaw, (eP - sP) * 1.4);
        var minSafeMs = Math.round(angleDist * 1300);
        var finalDurMs = Math.max(500, durMs, minSafeMs);
        var pxScale = Math.min(window.innerHeight * 0.38, 280);
        var needDx = -dYaw * pxScale;
        var needDy = -(eP - sP) * pxScale;
        var cStart = { x: curPos.x, y: curPos.y };
        if (dragCursor && activeTvCursor && cursorEl) {
          cursorEl.classList.add('is-clicking');
        }
        var t0 = null;
        var step = function(ts) {
          if (!tvActive || token !== tvRunToken) {
            if (cursorEl) cursorEl.classList.remove('is-clicking');
            return resolve();
          }
          if (!t0) t0 = ts;
          var p = Math.min(1, (ts - t0) / finalDurMs);
          var ease = -(Math.cos(Math.PI * p) - 1) / 2;
          v.setParameters({
            yaw: sY + dYaw * ease,
            pitch: sP + (eP - sP) * ease,
            fov: sF + (eF - sF) * ease
          });
          viewer._dirty = true;
          viewer.emit('viewChange');
          if (dragCursor && activeTvCursor && cursorEl) {
            var shifted = clampCursor(cStart.x + needDx * ease, cStart.y + needDy * ease);
            curPos.x = shifted.x; curPos.y = shifted.y;
            cursorEl.style.transform = 'translate3d(' + curPos.x.toFixed(1) + 'px,' + curPos.y.toFixed(1) + 'px,0)';
          }
          if (p < 1) requestAnimationFrame(step);
          else {
            if (cursorEl) cursorEl.classList.remove('is-clicking');
            resolve();
          }
        };
        requestAnimationFrame(step);
      });
    };

    var getMaxFov = function() {
      return 1.88; // Безопасное отдаление без искажения углов
    };

    var buildTvQueue = function() {
      setRepairStateForAuto(true);
      var hasRepair = scenes.some(function(s) { return /_REPAIR$/i.test(s.data.name || ''); });
      var pool = [];
      scenes.forEach(function(s) {
        var isRep = /_REPAIR$/i.test(s.data.name || '');
        if (hasRepair && !isSliderModeActive) {
          if (isRep) pool.push(s);
        } else if (!isRep) {
          pool.push(s);
        }
      });
      if (!pool.length) pool = scenes.slice();
      var curRaw = viewer.scene(), curWrap = null;
      for (var i = 0; i < scenes.length; i++) {
        if (scenes.at(i).scene === curRaw) { curWrap = scenes.at(i); break; }
      }
      var curResolved = curWrap ? (isSliderModeActive ? getScenePair(curWrap).base : resolveSceneVariant(curWrap)) : pool.at(0);
      var rest = pool.filter(function(s) { return s !== curResolved; });
      for (var k = rest.length - 1; k > 0; k--) {
        var rIdx = Math.floor(Math.random() * (k + 1));
        var tmp = rest.at(k); rest[k] = rest.at(rIdx); rest[rIdx] = tmp;
      }
      return curResolved ? [curResolved].concat(rest) : rest;
    };

    var goNextMenuTour = async function(token) {
      var isMenuVisible = Boolean(sceneListToggleElement && sceneListToggleElement.offsetParent !== null);
      if (activeTvNextTour && !isInIframe && !isDomclickMode && isMenuVisible) {
        var linkEls = Array.from(document.querySelectorAll('#sceneList .scenes a[href]'))
          .filter(function(a) { var h = a.getAttribute('href'); return h && !h.startsWith('javascript:'); });
        if (linkEls.length > 0) {
          var chosenLink = linkEls.at(Math.floor(Math.random() * linkEls.length));
          if (activeTvMode === 'human' && sceneListToggleElement && sceneListElement) {
            var tRect = sceneListToggleElement.getBoundingClientRect();
            await moveCursorTo(tRect.left + tRect.width * 0.5, tRect.top + tRect.height * 0.5, 650, token);
            await pulseCursorClick(token);
            sceneListElement.classList.add('enabled');
            sceneListToggleElement.classList.add('enabled');
            await waitTv(700, token);
            var lRect = chosenLink.getBoundingClientRect();
            await moveCursorTo(lRect.left + Math.min(120, lRect.width * 0.5), lRect.top + lRect.height * 0.5, 650, token);
            await pulseCursorClick(token);
          }
          try {
            sessionStorage.setItem('wolftour_tv_continue', '1');
            if (isObsDemoActive && obsDemoPref) sessionStorage.setItem('wolftour_obs_demo_mode', obsDemoPref);
          } catch (e) {}
          var nextHref = chosenLink.getAttribute('href');
          if (isAutoshowPreview && nextHref.indexOf('autoshowPreview=1') === -1) {
            nextHref += (nextHref.indexOf('?') === -1 ? '?' : '&') + 'autoshowPreview=1';
          }
          if (isObsDemoActive && obsDemoPref && nextHref.indexOf('obsDemo=') === -1) {
            nextHref += (nextHref.indexOf('?') === -1 ? '?' : '&') + 'obsDemo=' + encodeURIComponent(obsDemoPref);
          }
          window.location.href = nextHref;
          return;
        }
      }
      if (!tvActive || token !== tvRunToken) return;
      tvQueue = buildTvQueue();
      tvIndex = 0;
      if (activeTvMode === 'human') runHumanSimulation(token);
      else startTvSceneStep();
    };

    // --- ВЕТКА 1: КЛАССИЧЕСКИЙ АВТОПОКАЗ ПО КРУГУ ---
    var startTvSceneStep = function() {
      if (!tvActive) return;
      if (tvIndex >= tvQueue.length) { goNextMenuTour(tvRunToken); return; }
      var target = tvQueue.at(tvIndex);
      if (target && viewer.scene() !== target.scene) switchScene(target, false);
      var v = viewer.view();
      tvStartFov = v ? v.fov() : 1.7;
      tvYawAccum = 0;
      tvLastTs = performance.now();
    };

    var tvLoop = function(now) {
      if (!tvActive) { tvRafId = null; return; }
      var dt = Math.min((now - tvLastTs) / 1000, 0.1);
      tvLastTs = now;
      var v = viewer.view();
      if (v) {
        var stepYaw = TV_YAW_SPEED * dt;
        tvYawAccum += stepYaw;
        v.offsetYaw(stepYaw);
        var progress = Math.min(1, tvYawAccum / 2.2);
        var ease = 1 - Math.pow(1 - progress, 3);
        v.setFov(tvStartFov + (1.7 - tvStartFov) * ease);
        viewer._dirty = true;
        viewer.emit('viewChange');
      }
      if (tvYawAccum >= TV_FULL_CIRCLE) { tvIndex++; startTvSceneStep(); }
      if (tvActive) tvRafId = requestAnimationFrame(tvLoop);
    };

    // --- ВЕТКА 2: ИМИТАЦИЯ ЧЕЛОВЕКА ---
    var pickNaturalPitch = function() {
      var r = Math.random();
      if (r < 0.55) {
        return (Math.random() - 0.45) * 0.06; // Основной фокус прямо на середину
      }
      if (r < 0.90) {
        return 0.06 + Math.random() * 0.16; // Чуть ниже середины (мебель, интерьер, пол)
      }
      return -(0.03 + Math.random() * 0.05); // Редко и совсем немного выше середины
    };

    var tryOpenPlanAndPickRoom = async function(visitedIds, token, onlyUnvisited) {
      var useDh = hasDollhouseFeature && dhOpenBtn && Math.random() < 0.45;
      if (useDh) {
        var bRect = dhOpenBtn.getBoundingClientRect();
        await moveCursorTo(bRect.left + bRect.width * 0.5, bRect.top + bRect.height * 0.5, 650, token);
        await pulseCursorClick(token);
        openDollhouse(false);
        await waitTv(1400, token);
        var dhBtns = Array.from(document.querySelectorAll('#dollhouse-points .dh-room-point'));
        if (dhBtns.length) {
          var freshDh = dhBtns.filter(function(btnEl) {
            var lbl = (btnEl.textContent || '').trim();
            var matched = scenes.find(function(s) {
              return !/_REPAIR$/i.test(s.data.name || '') &&
                ((s.data.dollhouseCoords && s.data.dollhouseCoords.label === lbl) || s.data.name === lbl);
            });
            return matched ? !visitedIds[matched.data.id] : true;
          });
          if (!onlyUnvisited || freshDh.length > 0) {
            var poolDh = freshDh.length ? freshDh : dhBtns;
            var pickDh = poolDh.at(Math.floor(Math.random() * poolDh.length));
            var pRect = pickDh.getBoundingClientRect();
            await moveCursorTo(pRect.left + pRect.width * 0.5, pRect.top + pRect.height * 0.5, 700, token);
            await pulseCursorClick(token);
            pickDh.click();
            await waitTv(1100, token);
            return true;
          }
        }
        if (dhEnterBtn) dhEnterBtn.click();
      }
      if (ENABLE_MINIMAP && mapOpenBtn && mapWrapper) {
        if (!mapWrapper.classList.contains('active-state')) {
          var mRect = mapOpenBtn.getBoundingClientRect();
          await moveCursorTo(mRect.left + mRect.width * 0.5, mRect.top + mRect.height * 0.5, 650, token);
          await pulseCursorClick(token);
          mapOpenBtn.click();
          await waitTv(850, token);
        }
        var pts = Array.from(document.querySelectorAll('#mini-map-points .map-nav-point'));
        var unvisitedPts = pts.filter(function(el) { return !visitedIds[el.getAttribute('data-scene-id')]; });
        if (unvisitedPts.length > 0 || (!onlyUnvisited && pts.length > 0)) {
          var poolPts = unvisitedPts.length ? unvisitedPts : pts;
          var pickPt = poolPts.at(Math.floor(Math.random() * poolPts.length));
          var ptRect = pickPt.getBoundingClientRect();
          await moveCursorTo(ptRect.left + ptRect.width * 0.5, ptRect.top + ptRect.height * 0.5, 650, token);
          await pulseCursorClick(token);
          pickPt.click();
          await waitTv(500, token);
          if (mapWrapper.classList.contains('active-state') && mapCloseBtn) {
            var cRect = mapCloseBtn.getBoundingClientRect();
            await moveCursorTo(cRect.left + cRect.width * 0.5, cRect.top + cRect.height * 0.5, 550, token);
            await pulseCursorClick(token);
            mapCloseBtn.click();
            await waitTv(350, token);
          }
          return true;
        }
        if (mapWrapper.classList.contains('active-state') && mapCloseBtn) {
          mapCloseBtn.click();
        }
      }
      return false;
    };
    var runHumanSimulation = async function(token) {
      var visited = {};
      var sceneStayMs = Math.max(6, Number(activeTvHumanSec) || 10) * 1000;
      var beforeMs = Math.max(0, Number(activeTvBeforeSec) || 0) * 1000;
      var planTriggers = 1 + Math.floor(Math.random() * 2);
      var planDone = 0;

      var markRoomVisited = function(scWrap) {
        if (!scWrap || !scWrap.data) return;
        visited[scWrap.data.id] = true;
        var pair = getScenePair(scWrap);
        if (pair.base && pair.base.data) visited[pair.base.data.id] = true;
        if (pair.repair && pair.repair.data) visited[pair.repair.data.id] = true;
      };

      var isSceneVisited = function(sceneId) {
        if (visited[sceneId]) return true;
        var scWrap = findSceneById(sceneId);
        if (!scWrap) return false;
        var pair = getScenePair(scWrap);
        return Boolean((pair.base && visited[pair.base.data.id]) || (pair.repair && visited[pair.repair.data.id]));
      };

      var getUnvisitedQueue = function() {
        return tvQueue.filter(function(s) { return !isSceneVisited(s.data.id); });
      };

      setCursorVisible(true);
      setRepairStateForAuto(true);

      var safetyCounter = 0;
      var maxSafetySteps = Math.max(12, tvQueue.length * 3);

      while (safetyCounter++ < maxSafetySteps) {
        if (!tvActive || token !== tvRunToken) return;
        var curRaw = viewer.scene();
        var curWrap = scenes.find(function(s) { return s.scene === curRaw; }) || tvQueue.at(0);
        if (!curWrap) break;
        markRoomVisited(curWrap);

        var v = viewer.view();
        if (v) {
          await animateHumanCam((Math.random() - 0.5) * 0.45, pickNaturalPitch(), 1.7, 900, token, false);
        }

        var roomStart = Date.now();
        var beforeShownInRoom = false;

        while (Date.now() - roomStart < sceneStayMs) {
          if (!tvActive || token !== tvRunToken) return;
          var elapsed = Date.now() - roomStart;

          var hasRep = scenes.some(function(s) { return /_REPAIR$/i.test(s.data.name || ''); });
          if (hasRep && ENABLE_REPAIR_SWITCH && beforeMs > 0 && !beforeShownInRoom && elapsed > sceneStayMs * 0.35) {
            beforeShownInRoom = true;
            if (isSliderModeActive && compareHandleEl) {
              var hRect = compareHandleEl.getBoundingClientRect();
              await moveCursorTo(hRect.left + hRect.width * 0.5, hRect.top + hRect.height * 0.5, 550, token);
              await animateSliderDragForAuto(0.85, 1100, token, true);
              var slDir = Math.random() > 0.5 ? 1 : -1;
              var slYaw = slDir * (0.6 + Math.random() * 0.5);
              var slPitch = pickNaturalPitch();
              var slScale = Math.min(window.innerHeight * 0.38, 280);
              var slGrab = clampCursor(window.innerWidth * 0.5 + slYaw * slScale * 0.5, window.innerHeight * 0.5 + slPitch * slScale * 0.5);
              await moveCursorTo(slGrab.x, slGrab.y, 400, token);
              await animateHumanCam(slYaw, slPitch, 1.7, Math.max(1800, beforeMs), token, true);
              var hRectBack = compareHandleEl.getBoundingClientRect();
              await moveCursorTo(hRectBack.left + hRectBack.width * 0.5, hRectBack.top + hRectBack.height * 0.5, 450, token);
              var afterRatio = Math.max(0.05, Math.min(0.95, (Number(activeTvSliderPct) || 0) / 100));
              await animateSliderDragForAuto(afterRatio, 1100, token, true);
            } else {
              if (finishToggleInput) {
                var swRect = finishToggleInput.getBoundingClientRect();
                await moveCursorTo(swRect.left + swRect.width * 0.5, swRect.top + swRect.height * 0.5, 600, token);
                await pulseCursorClick(token);
              }
              setRepairStateForAuto(false);
              await animateHumanCam((Math.random() > 0.5 ? 1 : -1) * 0.65, pickNaturalPitch(), 1.7, beforeMs, token, true);
              if (finishToggleInput) {
                var swRect2 = finishToggleInput.getBoundingClientRect();
                await moveCursorTo(swRect2.left + swRect2.width * 0.5, swRect2.top + swRect2.height * 0.5, 600, token);
                await pulseCursorClick(token);
              }
              setRepairStateForAuto(true);
            }
            await waitTv(400, token);
            continue;
          }

          var dir = Math.random() > 0.45 ? 1 : -1;
          var turnYaw = dir * (0.65 + Math.random() * 0.75);
          var targetPitch = pickNaturalPitch();
          var roll = Math.random();
          var nextFov = 1.7;
          if (roll < 0.22) nextFov = 1.44 + Math.random() * 0.12;
          else if (roll < 0.36) nextFov = getMaxFov();

          var pxScale = Math.min(window.innerHeight * 0.38, 280);
          var vCur = viewer.view();
          var dPitch = targetPitch - (vCur ? vCur.pitch() : 0);
          var grabPt = clampCursor(
            window.innerWidth * 0.5 + turnYaw * pxScale * 0.5,
            window.innerHeight * 0.5 + dPitch * pxScale * 0.5
          );
          await moveCursorTo(grabPt.x, grabPt.y, 500, token);
          await animateHumanCam(turnYaw, targetPitch, nextFov, 2500 + Math.random() * 1100, token, true);

          var pMin = Math.max(0.2, Number(activeTvPauseMin) || 0.6) * 1000;
          var pMax = Math.max(pMin, (Number(activeTvPauseMax) || 1) * 1000);
          await waitTv(pMin + Math.random() * (pMax - pMin), token);

          if (Math.abs(nextFov - 1.7) > 0.05) {
            await animateHumanCam(dir * 0.16, pickNaturalPitch(), 1.7, 1300, token, false);
          }
        }

        // Проверяем, остались ли ещё непосещённые комнаты в текущей квартире
        var remainingRooms = getUnvisitedQueue();
        if (!remainingRooms.length) break;

        // Иногда делаем переход в непосещённую комнату через планировку / 3D-план
        if (planDone < planTriggers && Math.random() < 0.35) {
          planDone++;
          var jumpedByPlan = await tryOpenPlanAndPickRoom(visited, token, true);
          if (jumpedByPlan) continue;
        }

        // Ищем среди хотспотов текущей комнаты только ещё НЕ посещённые точки
        var links = (curWrap.data && Array.isArray(curWrap.data.linkHotspots)) ? curWrap.data.linkHotspots : [];
        var freshLinks = links.filter(function(h) { return !isSceneVisited(h.target); });

        if (freshLinks.length > 0) {
          var chosenHp = freshLinks.at(Math.floor(Math.random() * freshLinks.length));
          var vNow = viewer.view();
          if (vNow) {
            var dY = chosenHp.yaw - vNow.yaw();
            while (dY > Math.PI) dY -= Math.PI * 2;
            while (dY < -Math.PI) dY += Math.PI * 2;
            var hpPxScale = Math.min(window.innerHeight * 0.36, 260);
            var hpGrab = clampCursor(window.innerWidth * 0.5 + dY * hpPxScale * 0.5, window.innerHeight * 0.5);
            await moveCursorTo(hpGrab.x, hpGrab.y, 450, token);
            await animateHumanCam(dY, chosenHp.pitch * 0.6, 1.7, 1800, token, true);
            var scr = vNow.coordinatesToScreen({ yaw: chosenHp.yaw, pitch: chosenHp.pitch });
            if (scr && scr.x != null && scr.y != null) {
              await moveCursorTo(scr.x, scr.y, 600, token);
              await pulseCursorClick(token);
            }
          }
          var nextSc = findSceneById(chosenHp.target);
          if (nextSc) {
            switchScene(nextSc, KEEP_VIEW_ANGLE);
            await waitTv(450, token);
            continue;
          }
        }

        // Если вокруг текущей точки только уже осмотренные комнаты — открываем планировку и летим на непосещённую
        var escapedByPlan = await tryOpenPlanAndPickRoom(visited, token, true);
        if (escapedByPlan) continue;

        // Резервный переход на следующую непосещённую сцену (если планировка отключена)
        var nextUnvisited = remainingRooms.at(0);
        if (nextUnvisited) {
          switchScene(nextUnvisited, false);
          await waitTv(450, token);
        }
      }

      if (!tvActive || token !== tvRunToken) return;
      await goNextMenuTour(token);
    };
    var startTvAutoShow = function() {
      if (isAutoGuideRunning || window.WOLF_LIVE_ACTIVE || (xrCtrl && xrCtrl.isPresenting())) return;
      if (startControlsHint && startControlsHint.classList.contains('is-visible')) {
        startControlsHint.classList.remove('is-visible');
      }
      if (dhOverlay && !dhOverlay.classList.contains('is-hidden')) {
        dhOverlay.classList.add('is-hidden');
        document.body.classList.remove('dollhouse-active');
      }
      hideSceneList();
      if (mapWrapper) mapWrapper.classList.remove('active-state');
      if (mapOpenBtn) mapOpenBtn.classList.remove('hidden-state');

      tvQueue = buildTvQueue();
      if (!tvQueue.length) return;
      tvActive = true;
      tvRunToken++;
      var token = tvRunToken;

      if (activeTvMode === 'human') {
        document.body.classList.add('tv-autoshow-human');
        runHumanSimulation(token);
      } else {
        document.body.classList.add('tv-autoshow-active');
        if (activeTvHideHotspots) {
          document.body.classList.add('tv-hide-hotspots');
          document.querySelectorAll('.info-hotspot.is-open').forEach(function(el) { el.classList.remove('is-open'); });
        }
        tvIndex = 0;
        startTvSceneStep();
        tvRafId = requestAnimationFrame(tvLoop);
      }
    };

    var stopTvAutoShow = function() {
      if (tvActive) {
        tvActive = false;
        tvRunToken++;
        setCursorVisible(false);
        document.body.classList.remove('tv-autoshow-active', 'tv-autoshow-human', 'tv-hide-hotspots');
        if (tvRafId) { cancelAnimationFrame(tvRafId); tvRafId = null; }
      }
      try { sessionStorage.removeItem('wolftour_tv_continue'); } catch (e) {}
    };

    var applyObsComparePreference = function() {
      if (!isObsDemoActive || !obsDemoPref || !ENABLE_REPAIR_SWITCH || !hasAnyRepairScenes) return;
      var targetCmp = obsDemoPref === 'random' ? (Math.random() < 0.5 ? 'switch' : 'slider') : obsDemoPref;
      setRepairCompareMode(targetCmp, true);
    };

    var resetTvIdleTimer = function() {
      if (isObsDemoActive) return;
      stopTvAutoShow();
      clearTimeout(tvIdleTimer);
      if (window.WOLF_LIVE_ACTIVE || isAutoshowPreview || isInIframe || isDomclickMode || (xrCtrl && xrCtrl.isPresenting())) return;
      tvIdleTimer = setTimeout(startTvAutoShow, TV_IDLE_MS);
    };
    window._wolfResetTvIdle = resetTvIdleTimer;

    window._wolfStartObsDemo = function(modeChoice) {
      obsDemoPref = (modeChoice === 'switch' || modeChoice === 'slider' || modeChoice === 'random') ? modeChoice : 'random';
      isObsDemoActive = true;
      try {
        sessionStorage.setItem('wolftour_obs_demo_mode', obsDemoPref);
        sessionStorage.setItem('wolftour_tv_continue', '1');
      } catch (e) {}
      if (wmCard) wmCard.classList.add('is-hidden');
      if (startControlsHint) startControlsHint.classList.remove('is-visible');
      if (hintBox) { hintBox.classList.remove('is-visible'); hintBox.classList.add('is-dismissed'); }
      if (mapHintBox) { mapHintBox.classList.remove('is-visible'); mapHintBox.classList.add('is-dismissed'); }
      updateWmDemoUi();
      stopTvAutoShow();
      applyObsComparePreference();
      startTvAutoShow();
    };

    window._wolfStopObsDemo = function() {
      isObsDemoActive = false;
      obsDemoPref = '';
      try {
        sessionStorage.removeItem('wolftour_obs_demo_mode');
        sessionStorage.removeItem('wolftour_tv_continue');
      } catch (e) {}
      updateWmDemoUi();
      stopTvAutoShow();
      clearTimeout(tvIdleTimer);
      if (!window.WOLF_LIVE_ACTIVE && !isAutoshowPreview) {
        tvIdleTimer = setTimeout(startTvAutoShow, TV_IDLE_MS);
      }
    };

    window._wolfAutoshowPreviewApply = function(newCfg) {
      if (!newCfg) return;
      activeTvMode = newCfg.mode || 'human';
      activeTvIdleSec = newCfg.idleSeconds != null ? newCfg.idleSeconds : 20;
      activeTvRotSec = newCfg.rotationSeconds != null ? newCfg.rotationSeconds : 80;
      activeTvHumanSec = newCfg.humanSceneSeconds != null ? newCfg.humanSceneSeconds : 10;
      activeTvPauseMin = newCfg.pauseMinSec != null ? newCfg.pauseMinSec : 0.6;
      activeTvPauseMax = newCfg.pauseMaxSec != null ? newCfg.pauseMaxSec : 1;
      activeTvCursor = typeof newCfg.showCursor === 'boolean' ? newCfg.showCursor : true;
      activeTvBeforeSec = newCfg.beforeSeconds != null ? newCfg.beforeSeconds : 5;
      activeTvSliderPct = newCfg.sliderAfterPercent != null ? newCfg.sliderAfterPercent : 20;
      activeTvNextTour = typeof newCfg.switchToNextTour === 'boolean' ? newCfg.switchToNextTour : true;
      activeTvHideHotspots = typeof newCfg.hideHotspots === 'boolean' ? newCfg.hideHotspots : true;
      TV_YAW_SPEED = (Math.PI * 2) / Math.max(4, Number(activeTvRotSec) || 80);
      stopTvAutoShow();
      startTvAutoShow();
    };

    if (!isAutoshowPreview) {
      ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'keydown'].forEach(function(evt) {
        window.addEventListener(evt, resetTvIdleTimer, { passive: true, capture: true });
      });
    }

    window._wolfAutoshowNextTourNow = function() {
      if (!tvActive) return;
      tvRunToken++;
      goNextMenuTour(tvRunToken);
    };

    if ((isAutoshowPreview || isContinueFlag || isObsDemoActive) && !isDomclickMode && !isInIframe) {
      if (isObsDemoActive) applyObsComparePreference();
      startTvAutoShow();
    } else if (activeTvEnabled && !isInIframe && !isDomclickMode && window.location.search.indexOf('uiPreview=1') === -1) {
      resetTvIdleTimer();
    }
  }

})();
