(() => {
  const APP_VERSION = "v91";
  const QUICK_ROUTE_VER = 91;
  const ENFORCEMENT_MATCH_VER = 2;
  const APP_DOWNLOAD_URL = "https://f00147kelvin.github.io/tolo-traffic-pwa/";
  const QUICK_TAB_ID = "__quick__";
  const QUICK_ROUTE_KEY = "hk_traffic_quick_route_v1";
  const PREFS_KEY = "hk_traffic_prefs_v31";
  const TRIPS_KEY = "hk_traffic_trips_v31";
  const ACTIVE_TRIP_KEY = "hk_traffic_active_trip_v31";
  const MAX_TRIPS = 10;
  const MAX_ROUTES_PER_TRIP = 10;
  const AUTO_REFRESH_SECONDS = 60;

  const Engine = window.HKRouteEngine;

  // Built-in perfected routes for default demo trip: 元朗天后廟 ➔ 大圍培僑書院
  const BUILTIN_ROUTES = {
    tolo: {
      id: "tolo",
      is_custom: false,
      name: "吐露港公路",
      short_name: "吐露港公路",
      baseline_minutes: 31,
      distance_km: 32.5,
      tunnels: [],
      gmaps_url:
        "https://www.google.com/maps/dir/22.430695,114.0373031/%E5%A4%A7%E5%9C%8D/%E5%9F%B9%E5%83%91%E6%9B%B8%E9%99%A2/data=!4m19!4m18!1m1!4e1!1m5!1m4!1s0x3404070974c05b8d:0x88fb0052e6a45f00!8m2!3d22.371979!4d114.1750433!1m5!1m4!1s0x3404070a1c7b4797:0x6b3ad51bc06ae438!8m2!3d22.374391199999998!4d114.17345239999999!2m2!2b1!11b1!3e0",
      cameras: [
        { key: "SW113F", label: "① 博愛交匯處" },
        { key: "BC101F", label: "② 新田錦繡花園" },
        { key: "BC102F", label: "③ 新田米埔" },
        { key: "FH104F", label: "④ 粉嶺公路古洞" },
        { key: "FH706F", label: "⑤ 粉嶺站" },
        { key: "TP113F", label: "⑥ 康樂園" },
        { key: "TH703F", label: "⑦ 吐露港馬窩" },
        { key: "TH110F", label: "⑧ 吐露港科學園" },
        { key: "ST701F", label: "⑨ 吐露港污水廠" },
        { key: "AID90009", label: "⑩ 沙田瀝源邨" },
        { key: "TDS90010", label: "⑪ 沙田站落大圍" },
        { key: "ST112F", label: "⑫ 美田路迴旋處" },
      ],
      verify_q: "吐露港",
    },
    tailam_shingmun: {
      id: "tailam_shingmun",
      is_custom: false,
      name: "大欖隧道 ➔ 城門隧道",
      short_name: "大欖＋城隧",
      baseline_minutes: 34,
      distance_km: 28.6,
      tunnels: ["tailam", "shingmun"],
      gmaps_url:
        "https://www.google.com/maps/dir/22.4306744,114.0373271/%E5%9F%B9%E5%83%91%E6%9B%B8%E9%99%A2/data=!4m13!4m12!1m1!4e1!1m5!1m4!1s0x3404070a1c7b4797:0x6b3ad51bc06ae438!8m2!3d22.374391199999998!4d114.17345239999999!2m2!2b0!11b1!3e0",
      cameras: [
        { key: "SW113F", label: "① 博愛交匯處" },
        { key: "TDS30006", label: "② 青朗凹頭" },
        { key: "TDS30002", label: "③ 青朗八鄉" },
        { key: "AID03201", label: "④ 大欖九龍出口" },
        { key: "TR105F", label: "⑤ 屯公汀九" },
        { key: "TR101F", label: "⑥ 屯公柴灣角" },
        { key: "AID09104", label: "⑦ 象鼻山愉景新城" },
        { key: "AID09109", label: "⑧ 象鼻山城隧口" },
        { key: "AID09110", label: "⑨ 城隧沙田出口" },
        { key: "AID09112", label: "⑩ 城隧落美田路" },
        { key: "ST112F", label: "⑪ 美田路迴旋處" },
      ],
      verify_q: "大欖隧道 OR 城門隧道",
    },
    tailam_taiporoad: {
      id: "tailam_taiporoad",
      is_custom: false,
      name: "大欖隧道 ➔ 大埔道",
      short_name: "大欖＋大埔道",
      baseline_minutes: 35,
      distance_km: 29.4,
      tunnels: ["tailam"],
      gmaps_url:
        "https://www.google.com/maps/dir/22.4306901,114.0373293/Tai+Po+Road/%E5%9F%B9%E5%83%91%E6%9B%B8%E9%99%A2/data=!4m19!4m18!1m1!4e1!1m5!1m4!1s0x3404074c55c2617b:0x8b4a1b8e004444b4!8m2!3d22.3535889!4d114.1572807!1m5!1m4!1s0x3404070a1c7b4797:0x6b3ad51bc06ae438!8m2!3d22.374391199999998!4d114.17345239999999!2m2!2b0!11b1!3e0",
      cameras: [
        { key: "SW113F", label: "① 博愛交匯處" },
        { key: "TDS30006", label: "② 青朗凹頭" },
        { key: "TDS30002", label: "③ 青朗八鄉" },
        { key: "AID03201", label: "④ 大欖九龍出口" },
        { key: "TR105F", label: "⑤ 屯公汀九" },
        { key: "TW120F", label: "⑥ 荃灣路大涌道" },
        { key: "AID05207", label: "⑦ 荃灣路葵涌公園" },
        { key: "AID07201", label: "⑧ 呈祥道清麗苑" },
        { key: "K802F", label: "⑨ 呈祥道明愛醫院" },
        { key: "ST112F", label: "⑩ 大圍美田路" },
      ],
      verify_q: "大欖隧道 OR 大埔道",
    },
    tmr_taiporoad: {
      id: "tmr_taiporoad",
      is_custom: false,
      name: "屯門公路 ➔ 大埔道",
      short_name: "屯公＋大埔道",
      baseline_minutes: 43,
      distance_km: 39.8,
      tunnels: [],
      gmaps_url:
        "https://www.google.com/maps/dir/22.430677,114.0373471/22.3646195,114.0418202/22.370366,114.172765/%E5%9F%B9%E5%83%91%E6%9B%B8%E9%99%A2/data=!4m17!4m16!1m1!4e1!1m1!4e1!1m1!4e1!1m5!1m4!1s0x3404070a1c7b4797:0x6b3ad51bc06ae438!8m2!3d22.374391199999998!4d114.17345239999999!2m2!2b1!11b1!3e0",
      cameras: [
        { key: "SW112F", label: "① 元公十八鄉" },
        { key: "SW109F", label: "② 元公洪天路" },
        { key: "SW108F", label: "③ 元公丹桂村" },
        { key: "TDS91041", label: "④ 元公港深西部" },
        { key: "TR706F", label: "⑤ 屯公兆康站" },
        { key: "TR119F", label: "⑥ 屯公三聖墟" },
        { key: "TR116F", label: "⑦ 屯公小欖段" },
        { key: "TR107F", label: "⑧ 屯公深井段" },
        { key: "TR105F", label: "⑨ 屯公汀九段" },
        { key: "TW120F", label: "⑩ 荃灣路大涌道" },
        { key: "AID07201", label: "⑪ 呈祥道清麗苑" },
        { key: "K802F", label: "⑫ 呈祥道明愛醫院" },
        { key: "ST112F", label: "⑬ 大圍美田路" },
      ],
      verify_q: "屯門公路 OR 大埔道",
    },
  };

  function createDefaultDemoTrip() {
    return {
      id: "trip_default_yl_tw",
      originName: "元朗天后廟",
      destName: "大圍培僑書院",
      routes: [
        { id: "tolo", is_custom: false },
        { id: "tailam_shingmun", is_custom: false },
        { id: "tailam_taiporoad", is_custom: false },
        { id: "tmr_taiporoad", is_custom: false },
      ],
    };
  }

  // State persistence
  const defaultPrefs = { autoCheck: true, autoMonitor: true, autoSpeak: false };
  function loadPrefs() {
    try {
      return { ...defaultPrefs, ...JSON.parse(localStorage.getItem(PREFS_KEY) || "{}") };
    } catch {
      return { ...defaultPrefs };
    }
  }
  function savePrefs(p) {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(p));
    } catch {}
  }

  function loadTrips() {
    try {
      const arr = JSON.parse(localStorage.getItem(TRIPS_KEY) || "null");
      if (Array.isArray(arr) && arr.length > 0) return arr.slice(0, MAX_TRIPS);
    } catch {}
    return [createDefaultDemoTrip()];
  }
  function saveTrips() {
    try {
      localStorage.setItem(TRIPS_KEY, JSON.stringify(trips));
      localStorage.setItem(ACTIVE_TRIP_KEY, activeTripId);
    } catch {}
  }

  const prefs = loadPrefs();
  let trips = loadTrips();
  let activeTripId = localStorage.getItem(ACTIVE_TRIP_KEY) || trips[0].id;
  if (!trips.some((t) => t.id === activeTripId)) activeTripId = trips[0].id;

  let hkCatalogCache = null;
  let currentDemo = "";
  let deferredInstallPrompt = null;
  let lastLevelsByTrip = {}; // { tripId: { routeId: 0|1|2 } }
  let monitorCountdown = AUTO_REFRESH_SECONDS;
  let monitorTimerId = null;
  let isChecking = false;
  let editingTripId = null;
  let toastTimerId = null;

  const els = {
    lastCheckedText: document.getElementById("lastCheckedText"),
    topRefreshBtn: document.getElementById("topRefreshBtn"),
    openSettingsBtn: document.getElementById("openSettingsBtn"),
    openTollBoardBtn: document.getElementById("openTollBoardBtn"),
    tollPillDot: document.getElementById("tollPillDot"),
    tollPillIcon: document.getElementById("tollPillIcon"),
    tollBoardModal: document.getElementById("tollBoardModal"),
    closeTollBoardBtn: document.getElementById("closeTollBoardBtn"),
    tollBoardClock: document.getElementById("tollBoardClock"),
    vehiclePickerRow: document.getElementById("vehiclePickerRow"),
    tollBoardList: document.getElementById("tollBoardList"),
    installBanner: document.getElementById("installBanner"),
    installPwaBtn: document.getElementById("installPwaBtn"),
    tripTabsStrip: document.getElementById("tripTabsStrip"),
    routeHeaderBar: document.getElementById("routeHeaderBar"),
    quickCheckPanel: document.getElementById("quickCheckPanel"),
    quickCollapsedBar: document.getElementById("quickCollapsedBar"),
    quickCollapsedInfo: document.getElementById("quickCollapsedInfo"),
    quickCollapsedTitle: document.getElementById("quickCollapsedTitle"),
    quickCollapsedCount: document.getElementById("quickCollapsedCount"),
    quickExpandBtn: document.getElementById("quickExpandBtn"),
    quickCollapsedClearBtn: document.getElementById("quickCollapsedClearBtn"),
    quickExpandableBody: document.getElementById("quickExpandableBody"),
    quickCollapseBtn: document.getElementById("quickCollapseBtn"),
    quickUrlInput: document.getElementById("quickUrlInput"),
    quickPasteBtn: document.getElementById("quickPasteBtn"),
    quickAnalyzeBtn: document.getElementById("quickAnalyzeBtn"),
    quickClearBtn: document.getElementById("quickClearBtn"),
    quickStatusBox: document.getElementById("quickStatusBox"),
    quickTripBanner: document.getElementById("quickTripBanner"),
    quickShortLinkHelper: document.getElementById("quickShortLinkHelper"),
    quickOpenShortLinkBtn: document.getElementById("quickOpenShortLinkBtn"),
    originLabel: document.getElementById("originLabel"),
    destLabel: document.getElementById("destLabel"),
    openAddRouteBtn: document.getElementById("openAddRouteBtn"),
    openEditTripBtn: document.getElementById("openEditTripBtn"),
    shareTripBtn: document.getElementById("shareTripBtn"),
    demoActiveBar: document.getElementById("demoActiveBar"),
    demoActiveText: document.getElementById("demoActiveText"),
    exitDemoBtn: document.getElementById("exitDemoBtn"),
    routesList: document.getElementById("routesList"),
    footerMeta: document.getElementById("footerMeta"),
    // Trip Modal
    tripModal: document.getElementById("tripModal"),
    tripModalTitle: document.getElementById("tripModalTitle"),
    closeTripModalBtn: document.getElementById("closeTripModalBtn"),
    tripOriginInput: document.getElementById("tripOriginInput"),
    tripDestInput: document.getElementById("tripDestInput"),
    tripRoutesManageWrap: document.getElementById("tripRoutesManageWrap"),
    tripRoutesManageLabel: document.getElementById("tripRoutesManageLabel"),
    tripRoutesManageList: document.getElementById("tripRoutesManageList"),
    saveTripBtn: document.getElementById("saveTripBtn"),
    deleteTripBtn: document.getElementById("deleteTripBtn"),
    manualImportWrap: document.getElementById("manualImportWrap"),
    manualImportInput: document.getElementById("manualImportInput"),
    manualImportBtn: document.getElementById("manualImportBtn"),
    importTripModal: document.getElementById("importTripModal"),
    closeImportTripBtn: document.getElementById("closeImportTripBtn"),
    importTripSummary: document.getElementById("importTripSummary"),
    importTripStatus: document.getElementById("importTripStatus"),
    confirmImportTripBtn: document.getElementById("confirmImportTripBtn"),
    cancelImportTripBtn: document.getElementById("cancelImportTripBtn"),
    // Add Route Modal
    addRouteModal: document.getElementById("addRouteModal"),
    addRouteModalTitle: document.getElementById("addRouteModalTitle"),
    closeAddRouteBtn: document.getElementById("closeAddRouteBtn"),
    routeNameInput: document.getElementById("routeNameInput"),
    routeUrlInput: document.getElementById("routeUrlInput"),
    addRouteStatus: document.getElementById("addRouteStatus"),
    shortLinkHelper: document.getElementById("shortLinkHelper"),
    openShortLinkBtn: document.getElementById("openShortLinkBtn"),
    routePreviewBox: document.getElementById("routePreviewBox"),
    analyzeAndAddRouteBtn: document.getElementById("analyzeAndAddRouteBtn"),
    confirmAddRouteBtn: document.getElementById("confirmAddRouteBtn"),
    // Settings Modal
    settingsModal: document.getElementById("settingsModal"),
    closeSettingsBtn: document.getElementById("closeSettingsBtn"),
    autoCheckToggle: document.getElementById("autoCheckToggle"),
    autoMonitorToggle: document.getElementById("autoMonitorToggle"),
    autoSpeakToggle: document.getElementById("autoSpeakToggle"),
    themeModeRow: document.getElementById("themeModeRow"),
    ambientModeRow: document.getElementById("ambientModeRow"),
    ambientSwatchesWrap: document.getElementById("ambientSwatchesWrap"),
    ambientSwatchLabel: document.getElementById("ambientSwatchLabel"),
    ambientSwatches: document.getElementById("ambientSwatches"),
    ambientBrightnessSlider: document.getElementById("ambientBrightnessSlider"),
    ambientBrightnessVal: document.getElementById("ambientBrightnessVal"),
    ambientMusicStatus: document.getElementById("ambientMusicStatus"),
    ambientLayer: document.getElementById("ambientLayer"),
    ambientEqDock: document.getElementById("ambientEqDock"),
    copyAppUrlBtn: document.getElementById("copyAppUrlBtn"),
    shareAppDownloadBtn: document.getElementById("shareAppDownloadBtn"),
    settingsInstallPwaBtn: document.getElementById("settingsInstallPwaBtn"),
    testAlertPopupBtn: document.getElementById("testAlertPopupBtn"),
    resetDefaultTripBtn: document.getElementById("resetDefaultTripBtn"),
    saveSettingsBtn: document.getElementById("saveSettingsBtn"),
    // CCTV & Escalation Modals
    cctvModal: document.getElementById("cctvModal"),
    cctvModalTitle: document.getElementById("cctvModalTitle"),
    cctvModalImg: document.getElementById("cctvModalImg"),
    closeCctvBtn: document.getElementById("closeCctvBtn"),
    escalationModal: document.getElementById("escalationModal"),
    escalationSheet: document.getElementById("escalationSheet"),
    escalationBadge: document.getElementById("escalationBadge"),
    escalationTitle: document.getElementById("escalationTitle"),
    escalationList: document.getElementById("escalationList"),
    escalationRoutesLabel: document.getElementById("escalationRoutesLabel"),
    escalationRouteChoices: document.getElementById("escalationRouteChoices"),
    closeEscalationBtn: document.getElementById("closeEscalationBtn"),
    toastBanner: document.getElementById("toastBanner"),
  };

  function loadQuickState() {
    try {
      const raw = localStorage.getItem(QUICK_ROUTE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.routes) && parsed.routes.length > 0) {
          return {
            ver: Number(parsed.ver) || 0,
            title: String(parsed.title || ""),
            sourceUrl: String(parsed.sourceUrl || parsed.routes[0]?.gmaps_url || ""),
            routes: parsed.routes,
          };
        }
        // Backwards compatibility with legacy single-route object
        if (parsed && parsed.gmaps_url) {
          return {
            ver: 0,
            title: String(parsed.name || ""),
            sourceUrl: String(parsed.gmaps_url || ""),
            routes: [parsed],
          };
        }
      }
    } catch {}
    return { ver: QUICK_ROUTE_VER, title: "", sourceUrl: "", routes: [] };
  }

  let quickState = loadQuickState();
  let quickInputExpanded = quickState.routes.length === 0;

  function saveQuickState() {
    try {
      if (quickState && Array.isArray(quickState.routes) && quickState.routes.length > 0) {
        localStorage.setItem(QUICK_ROUTE_KEY, JSON.stringify(quickState));
      } else {
        localStorage.removeItem(QUICK_ROUTE_KEY);
      }
    } catch {}
  }

  function isQuickMode() {
    return activeTripId === QUICK_TAB_ID;
  }

  function getActiveTrip() {
    if (isQuickMode()) {
      return {
        id: QUICK_TAB_ID,
        originName: quickState.title || "快速查詢",
        destName: quickState.routes.length > 1 ? `共 ${quickState.routes.length} 條路線` : "貼上連結即睇",
        routes: quickState.routes || [],
      };
    }
    return trips.find((t) => t.id === activeTripId) || trips[0];
  }

  function getHktNow() {
    const now = new Date();
    return new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 8 * 3600000);
  }

  function formatHm(d) {
    return [d.getHours(), d.getMinutes()].map((n) => String(n).padStart(2, "0")).join(":");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function showToast(msg) {
    els.toastBanner.textContent = msg;
    els.toastBanner.classList.add("show");
    if (toastTimerId) clearTimeout(toastTimerId);
    toastTimerId = setTimeout(() => els.toastBanner.classList.remove("show"), 2600);
  }

  function isAndroid() {
    return /Android/i.test(navigator.userAgent || "");
  }

  function toAndroidApi1Url(rawUrl) {
    const clean = String(rawUrl || "https://www.google.com/maps").trim();
    // Already ?api=1 -> normalize strict order (origin -> destination -> waypoints -> travelmode=driving)
    if (/[?&]api=1\b/i.test(clean)) {
      try {
        const u = new URL(clean);
        const o = u.searchParams.get("origin") || "";
        const d = u.searchParams.get("destination") || "";
        const w = u.searchParams.get("waypoints") || "";
        if (o && d) {
          const enc = (s) => encodeURIComponent(s).replace(/%2C/gi, ",");
          let out = `https://www.google.com/maps/dir/?api=1&origin=${enc(o)}&destination=${enc(d)}`;
          if (w) out += `&waypoints=${enc(w)}`;
          out += "&travelmode=driving";
          return out;
        }
      } catch {}
      return clean;
    }
    // Convert /maps/dir/A/B/C/data=... into official ?api=1&origin=A&destination=C&waypoints=B&travelmode=driving
    // so Android native Google Maps App NEVER drops the final destination (C) on 3+ stop routes!
    const dirM = clean.match(/\/maps\/dir\/([^?]+)/i);
    if (dirM) {
      const segs = dirM[1].split("/").filter((s) => s && !s.startsWith("@") && !s.startsWith("data="));
      const dataPart = (clean.match(/\/data=([^?]+)/i) || [])[1] || "";
      const dataCoords = [];
      const reCoord = /!8m2!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/g;
      let cm;
      while ((cm = reCoord.exec(dataPart)) !== null) {
        dataCoords.push(`${parseFloat(cm[1]).toFixed(6)},${parseFloat(cm[2]).toFixed(6)}`);
      }
      let ci = 0;
      const pts = segs.map((seg) => {
        const dec = decodeURIComponent(seg.replace(/\+/g, " ")).trim();
        const m = dec.match(/^(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)$/);
        if (m) return `${parseFloat(m[1]).toFixed(6)},${parseFloat(m[2]).toFixed(6)}`;
        if (ci < dataCoords.length) return dataCoords[ci++];
        return dec;
      });
      if (pts.length >= 2) {
        const enc = (s) => encodeURIComponent(s).replace(/%2C/gi, ",");
        const origin = pts[0];
        const dest = pts[pts.length - 1];
        const mids = pts.slice(1, -1);
        let out = `https://www.google.com/maps/dir/?api=1&origin=${enc(origin)}&destination=${enc(dest)}`;
        if (mids.length > 0) out += `&waypoints=${mids.map(enc).join("%7C")}`;
        out += "&travelmode=driving";
        return out;
      }
    }
    return clean;
  }

  function sanitizeHttpUrl(raw, fallback) {
    const s = String(raw || "").trim();
    return /^https?:\/\//i.test(s) ? s : fallback;
  }

  function buildGmapsNavLink(gmapsUrl, avoidTolls) {
    // Convert 3+ stop /maps/dir/A/B/C/data=... into proven ?api=1&origin=A&destination=C&waypoints=B&travelmode=driving
    // using ONLY the user's exact stops from their original link (prevents Android Maps App from dropping final stop C!).
    // For 2-stop routes without waypoints, keep /maps/dir/A/B/data=... with explicit !2b0/!2b1.
    let raw = sanitizeHttpUrl(gmapsUrl, "https://www.google.com/maps");
    if (typeof avoidTolls === "boolean" && Engine && Engine.enforceGoogleMapsTollFlag) {
      raw = Engine.enforceGoogleMapsTollFlag(raw, avoidTolls);
    }
    const dirM = raw.match(/\/maps\/dir\/([^?]+)/i);
    const stopCount = dirM ? dirM[1].split("/").filter((s) => s && !s.startsWith("@") && !s.startsWith("data=")).length : 0;
    const clean = stopCount >= 3 ? toAndroidApi1Url(raw) : raw;
    if (isAndroid()) {
      const stripped = clean.replace(/^https?:\/\//i, "");
      return {
        google_maps: `intent://${stripped}#Intent;scheme=https;action=android.intent.action.VIEW;package=com.google.android.apps.maps;end`,
        use_blank: false,
      };
    }
    return { google_maps: clean, use_blank: true };
  }

  function placeholderSvgDataUri(camKey, subtitle, color = "#38bdf8") {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
      <rect width="640" height="360" fill="#0f172a"/>
      <rect x="20" y="20" width="600" height="320" rx="16" fill="none" stroke="${color}" stroke-opacity="0.5" stroke-width="2" stroke-dasharray="8 6"/>
      <text x="48" y="64" fill="#e2e8f0" font-family="sans-serif" font-size="22" font-weight="700">CCTV ${camKey}</text>
      <text x="320" y="190" text-anchor="middle" fill="#f8fafc" font-family="sans-serif" font-size="24" font-weight="700">${subtitle}</text>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  function speedColorClass(kmh) {
    if (kmh == null) return "na";
    if (kmh <= 25) return "bad";
    if (kmh <= 48) return "warn";
    return "ok";
  }

  function resolveIncidentUrl(inc) {
    if (inc && inc.url && /^https?:\/\//i.test(String(inc.url).trim())) return String(inc.url).trim();
    const src = String(inc?.source || "");
    if (src.includes("Telegram") || src.includes("TG")) return "https://t.me/s/HK_Traffic_News";
    if (src.includes("運輸署")) return "https://www.td.gov.hk/tc/special_news/spnews.htm";
    if (src.includes("881") || src.includes("商台")) return "https://www.881903.com/news/traffic";
    return "https://www.td.gov.hk/tc/special_news/spnews.htm";
  }

  function buildVerifyLinksForRoute(r) {
    const q = r.verify_q || (r.incident_kws || []).slice(0, 2).join(" OR ") || r.short_name || "香港 交通";
    const enc = encodeURIComponent(q);
    const encCrash = encodeURIComponent(`${(r.incident_kws && r.incident_kws[0]) || r.short_name || "香港"} 撞車`);
    return [
      { tag: "Threads", label: `${r.short_name}最新實況貼文`, url: `https://www.threads.net/search?q=${enc}&serp_type=recent` },
      { tag: "Facebook", label: `搜尋「${r.short_name} 撞車」報料`, url: `https://m.facebook.com/search/posts/?q=${encCrash}` },
      { tag: "Telegram", label: "全港交通消息 @HK_Traffic_News", url: "https://t.me/s/HK_Traffic_News" },
      { tag: "商台 881", label: "《馬路的事》即時交通消息", url: "https://www.881903.com/news/traffic" },
      { tag: "運輸署", label: "官方特別交通消息", url: "https://www.td.gov.hk/tc/special_news/spnews.htm" },
    ];
  }

  function speakCantonese(text) {
    if (!text || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "zh-HK";
    utter.rate = 1.06;
    const voices = window.speechSynthesis.getVoices() || [];
    const hkVoice =
      voices.find((v) => v.lang.toLowerCase().includes("zh-hk")) ||
      voices.find((v) => v.lang.toLowerCase().includes("yue")) ||
      voices.find((v) => v.lang.toLowerCase().includes("zh"));
    if (hkVoice) utter.voice = hkVoice;
    window.speechSynthesis.speak(utter);
  }

  function playAlertChime(isRed) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const freqs = isRed ? [880, 660, 880] : [660, 780];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = f;
        gain.gain.setValueAtTime(0.18, ctx.currentTime + idx * 0.16);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.16 + 0.14);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.16);
        osc.stop(ctx.currentTime + idx * 0.16 + 0.15);
      });
    } catch {}
  }

  let latestEvaluated = [];

  function showEscalationPopup(escalations, routeItems) {
    // Strictly foreground-only: never alert when App is closed or hidden
    if (document.hidden || !escalations || escalations.length === 0) return;
    const trip = getActiveTrip();
    const tripLabel = isQuickMode()
      ? quickState.title || "快速查詢"
      : trip
      ? `${trip.originName} ➔ ${trip.destName}`
      : "當前行程";
    const hasRed = escalations.some((e) => e.toLevel === 2);
    const escById = new Map(escalations.map((e) => [e.routeId, e]));
    const items = Array.isArray(routeItems)
      ? routeItems.filter((it) => it && it.route && it.route.nav_links)
      : routeItems && routeItems.nav_links
      ? [{ route: routeItems, badge: { level: 0, text: "🟢 暢順" } }]
      : [];
    const recommendedRoute = items.length > 0 ? items[0].route : null;

    els.escalationSheet.className = `alert-modal-sheet ${hasRed ? "" : "warn"}`;
    els.escalationBadge.textContent = hasRed ? "🚨 緊急路況惡化（升級紅燈）" : "⚠️ 路況轉慢提示（升級黃燈）";
    els.escalationTitle.textContent = `📍 ${tripLabel}`;

    els.escalationList.innerHTML = escalations
      .map(
        (e) =>
          `<li><strong>${escapeHtml(e.routeName)}</strong>：由 <strong>${e.fromText}</strong> ➔ <strong>${e.toText}</strong><br/><span style="color:#cbd5e1;font-size:12px;">${escapeHtml(e.reason)}</span></li>`
      )
      .join("");

    if (items.length > 0) {
      els.escalationRoutesLabel.style.display = "block";
      els.escalationRoutesLabel.textContent = `🧭 揀選「${tripLabel}」行車路線（即時開 Google Maps）：`;
      els.escalationRouteChoices.style.display = "flex";
      els.escalationRouteChoices.innerHTML = items
        .map(({ route: r, badge }, idx) => {
          const esc = escById.get(r.id) || null;
          const isEsc = !!esc;
          const isBest = idx === 0 && !isEsc;
          const lvl = badge ? badge.level : 0;
          const dot = lvl === 2 ? "🔴" : lvl === 1 ? "🟡" : "🟢";
          const rawTxt = String(badge?.label || badge?.text || (lvl === 2 ? "塞車/撞車" : lvl === 1 ? "慢車" : "暢順")).trim();
          const hasLeadingDot = /^[🟢🟡🔴]/.test(rawTxt);
          const statusLine = isEsc
            ? `由 ${esc.fromText} ➔ ${esc.toText}`
            : hasLeadingDot
            ? rawTxt
            : `${dot} ${rawTxt}`;
          const durTxt = r.duration_min != null ? ` · 約 ${r.duration_min} 分鐘` : "";
          const tollTxt = r.toll && r.toll.total_hkd > 0 ? ` · 隧道 $${r.toll.total_hkd}` : " · 免費";
          const targetAttrs = r.nav_links.use_blank === false ? "" : ' target="_blank" rel="noopener"';
          const pillHtml = isBest
            ? '<span class="alert-route-pill best">★ 最快推薦</span>'
            : isEsc
            ? '<span class="alert-route-pill esc">剛惡化</span>'
            : "";
          return `
            <a class="alert-route-btn ${isBest ? "best" : isEsc ? "escalated" : ""}" href="${escapeHtml(r.nav_links.google_maps)}"${targetAttrs}>
              <div class="alert-route-left">
                <div class="alert-route-name">${escapeHtml(r.name)}${pillHtml}</div>
                <div class="alert-route-meta">${statusLine}${durTxt}${tollTxt}</div>
              </div>
              <span class="alert-route-go">🧭 改行</span>
            </a>`;
        })
        .join("");

      els.escalationRouteChoices.querySelectorAll(".alert-route-btn").forEach((a) => {
        a.addEventListener("click", () => {
          els.escalationModal.classList.remove("open");
        });
      });
    } else {
      els.escalationRoutesLabel.style.display = "none";
      els.escalationRouteChoices.style.display = "none";
      els.escalationRouteChoices.innerHTML = "";
    }

    els.escalationModal.classList.add("open");
    try {
      if (navigator.vibrate) navigator.vibrate(hasRed ? [300, 120, 300, 120, 450] : [220, 100, 220]);
    } catch {}
    playAlertChime(hasRed);
    if (prefs.autoSpeak) {
      const spoken = `注意！${tripLabel}，${escalations.map((e) => `${e.routeShort}由${e.fromShort}轉為${e.toShort}`).join("，")}。${
        recommendedRoute && !escById.has(recommendedRoute.id) ? `建議可考慮改行${recommendedRoute.short_name}。` : ""
      }`;
      speakCantonese(spoken);
    }
  }

  let lastLiveFeedCache = null;

  async function fetchLiveFeed() {
    if (!window.location.protocol.startsWith("http")) {
      return { ok: false, incidents: [], route_speeds: {}, camera_speeds: {}, all_speeds: {}, updated_at_display: "" };
    }
    const sources = [
      "https://hk-traffic-api.vercel.app/api/live-feed",
      `./live-feed.json?t=${Date.now()}`,
    ];
    for (const url of sources) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      try {
        const resp = await fetch(url, { cache: "no-store", signal: ctrl.signal });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const json = await resp.json();
        if (!json || (!json.speeds_ok && !Object.keys(json.all_speeds || {}).length)) {
          throw new Error("Empty feed");
        }
        const parsed = {
          ok: true,
          incidents: Array.isArray(json.incidents) ? json.incidents : [],
          route_speeds: json.route_speeds && typeof json.route_speeds === "object" ? json.route_speeds : {},
          camera_speeds: json.camera_speeds && typeof json.camera_speeds === "object" ? json.camera_speeds : {},
          all_speeds: json.all_speeds && typeof json.all_speeds === "object" ? json.all_speeds : {},
          updated_at: json.updated_at || "",
          updated_at_display: json.updated_at_display || "",
        };
        lastLiveFeedCache = parsed;
        return parsed;
      } catch {
        // Try next source
      } finally {
        clearTimeout(timer);
      }
    }
    // Network down (tunnel / car park): reuse last data but FLAG it as stale so the UI never pretends it's fresh
    if (lastLiveFeedCache) return { ...lastLiveFeedCache, stale: true };
    return { ok: false, incidents: [], route_speeds: {}, camera_speeds: {}, all_speeds: {}, updated_at_display: "" };
  }

  async function ensureHkCatalog() {
    if (hkCatalogCache) return hkCatalogCache;
    const resp = await fetch(`./hk-catalog.json?t=${Date.now()}`, { cache: "no-store" });
    if (!resp.ok) throw new Error("未能載入全港運輸署探測器資料庫，請確認網絡連線。");
    hkCatalogCache = await resp.json();
    return hkCatalogCache;
  }

  function syncQuickPanelUI() {
    const qm = isQuickMode();
    if (els.routeHeaderBar) els.routeHeaderBar.style.display = qm ? "none" : "flex";
    if (els.quickCheckPanel) els.quickCheckPanel.classList.toggle("show", qm);
    if (!qm) return;
    const cnt = (quickState.routes || []).length;
    const isCollapsed = cnt > 0 && !quickInputExpanded && !quickAnalyzing;
    if (els.quickCheckPanel) els.quickCheckPanel.classList.toggle("collapsed", isCollapsed);
    if (els.quickCollapsedBar) els.quickCollapsedBar.style.display = isCollapsed ? "flex" : "none";
    if (els.quickExpandableBody) els.quickExpandableBody.style.display = isCollapsed ? "none" : "block";
    if (els.quickCollapseBtn) els.quickCollapseBtn.style.display = cnt > 0 && !isCollapsed ? "inline-block" : "none";
    if (els.quickClearBtn) els.quickClearBtn.style.display = cnt > 0 ? "inline-block" : "none";
    if (els.quickCollapsedTitle) {
      els.quickCollapsedTitle.textContent = quickState.title ? `📍 ${quickState.title}` : "⚡ 快速查詢結果";
    }
    if (els.quickCollapsedCount) {
      if (cnt > 1) {
        els.quickCollapsedCount.style.display = "inline-block";
        els.quickCollapsedCount.textContent = `原線＋${cnt - 1} 替代`;
      } else {
        els.quickCollapsedCount.style.display = "none";
      }
    }
    if (els.quickTripBanner) {
      if (!isCollapsed && cnt > 1 && quickState.title) {
        const altCnt = cnt - 1;
        els.quickTripBanner.style.display = "flex";
        els.quickTripBanner.innerHTML = `<span class="quick-trip-banner-route">📍 ${escapeHtml(quickState.title)}</span><span class="quick-trip-banner-count">原線＋${altCnt} 條替代</span>`;
      } else {
        els.quickTripBanner.style.display = "none";
        els.quickTripBanner.innerHTML = "";
      }
    }
  }

  function renderTripTabs() {
    const qm = isQuickMode();
    const trip = getActiveTrip();
    if (!qm) {
      els.originLabel.textContent = trip.originName;
      els.destLabel.textContent = trip.destName;
      els.openAddRouteBtn.textContent = `➕ 路線 (${(trip.routes || []).length}/${MAX_ROUTES_PER_TRIP})`;
    }
    syncQuickPanelUI();

    const quickTabHtml = `<button class="trip-tab quick-trip-tab ${qm ? "active" : ""}" id="quickTripTabBtn" type="button">⚡ 快速查詢</button>`;
    const tabsHtml = trips
      .map((t, idx) => {
        const isActive = t.id === activeTripId;
        const active = isActive ? "active" : "";
        const moveLeft =
          isActive && trips.length > 1 && idx > 0
            ? `<span class="trip-tab-move" data-move-trip-id="${escapeHtml(t.id)}" data-move-dir="-1" role="button" aria-label="向左移動">◀</span>`
            : "";
        const moveRight =
          isActive && trips.length > 1 && idx < trips.length - 1
            ? `<span class="trip-tab-move" data-move-trip-id="${escapeHtml(t.id)}" data-move-dir="1" role="button" aria-label="向右移動">▶</span>`
            : "";
        const closeX =
          trips.length > 1
            ? `<span class="trip-tab-x" data-del-trip-id="${escapeHtml(t.id)}" role="button" aria-label="刪除此行程">✕</span>`
            : "";
        return `<button class="trip-tab ${active}" data-trip-id="${escapeHtml(t.id)}" draggable="${trips.length > 1 ? "true" : "false"}" type="button">${moveLeft}<span class="trip-tab-label">${escapeHtml(t.originName)} ➔ ${escapeHtml(t.destName)}</span>${moveRight}${closeX}</button>`;
      })
      .join("");
    const addBtnHtml =
      trips.length < MAX_TRIPS
        ? `<button class="trip-tab add-trip-tab" id="addTripTabBtn" type="button">＋ 新增行程 (${trips.length}/${MAX_TRIPS})</button>`
        : "";
    els.tripTabsStrip.innerHTML = quickTabHtml + tabsHtml + addBtnHtml;

    const quickBtn = document.getElementById("quickTripTabBtn");
    if (quickBtn) {
      quickBtn.addEventListener("click", () => {
        if (activeTripId === QUICK_TAB_ID) {
          if (quickState.routes.length > 0) {
            quickInputExpanded = !quickInputExpanded;
            syncQuickPanelUI();
            if (quickInputExpanded && els.quickUrlInput) setTimeout(() => els.quickUrlInput.focus(), 60);
          } else if (els.quickUrlInput) {
            els.quickUrlInput.focus();
          }
          return;
        }
        activeTripId = QUICK_TAB_ID;
        currentDemo = "";
        syncDemoButtons();
        renderTripTabs();
        if (quickState.routes.length > 0 && quickState.ver !== QUICK_ROUTE_VER && quickState.sourceUrl) {
          if (els.quickUrlInput && !els.quickUrlInput.value) els.quickUrlInput.value = quickState.sourceUrl;
          showToast("🔄 正自動升級舊版快速查詢路線為最新露天中途點＋免隧道費版本...");
          runQuickLinkCheck(null);
          return;
        }
        runCheck(true);
        if (!quickState.routes.length && els.quickUrlInput) {
          setTimeout(() => els.quickUrlInput.focus(), 80);
        }
      });
    }

    els.tripTabsStrip.querySelectorAll(".trip-tab-move[data-move-trip-id]").forEach((mEl) => {
      mEl.addEventListener("click", (e) => {
        e.stopPropagation();
        const tid = mEl.dataset.moveTripId;
        const dir = Number(mEl.dataset.moveDir);
        const curIdx = trips.findIndex((t) => t.id === tid);
        const nextIdx = curIdx + dir;
        if (curIdx < 0 || nextIdx < 0 || nextIdx >= trips.length) return;
        const [item] = trips.splice(curIdx, 1);
        trips.splice(nextIdx, 0, item);
        saveTrips();
        renderTripTabs();
        const activeBtn = els.tripTabsStrip.querySelector(`.trip-tab[data-trip-id="${tid}"]`);
        if (activeBtn && activeBtn.scrollIntoView) activeBtn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      });
    });

    // Desktop drag-and-drop reorder support in addition to mobile ◀ ▶ buttons
    let draggedTripId = null;
    els.tripTabsStrip.querySelectorAll(".trip-tab[data-trip-id]").forEach((btn) => {
      btn.addEventListener("dragstart", () => {
        draggedTripId = btn.dataset.tripId;
      });
      btn.addEventListener("dragover", (e) => {
        if (draggedTripId && draggedTripId !== btn.dataset.tripId) e.preventDefault();
      });
      btn.addEventListener("drop", (e) => {
        e.preventDefault();
        const targetId = btn.dataset.tripId;
        if (!draggedTripId || draggedTripId === targetId) return;
        const fromIdx = trips.findIndex((t) => t.id === draggedTripId);
        const toIdx = trips.findIndex((t) => t.id === targetId);
        if (fromIdx < 0 || toIdx < 0) return;
        const [moved] = trips.splice(fromIdx, 1);
        trips.splice(toIdx, 0, moved);
        draggedTripId = null;
        saveTrips();
        renderTripTabs();
      });
    });

    els.tripTabsStrip.querySelectorAll(".trip-tab-x[data-del-trip-id]").forEach((xEl) => {
      xEl.addEventListener("click", (e) => {
        e.stopPropagation();
        const delId = xEl.dataset.delTripId;
        if (trips.length <= 1) return;
        const targetTrip = trips.find((t) => t.id === delId);
        if (!targetTrip) return;
        if (!confirm(`確定刪除行程「${targetTrip.originName} ➔ ${targetTrip.destName}」及入面所有路線？`)) return;
        trips = trips.filter((t) => t.id !== delId);
        if (activeTripId === delId) activeTripId = trips[0].id;
        currentDemo = "";
        saveTrips();
        renderTripTabs();
        runCheck(true);
        showToast("已刪除行程");
      });
    });

    els.tripTabsStrip.querySelectorAll(".trip-tab[data-trip-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.tripId === activeTripId) return;
        activeTripId = btn.dataset.tripId;
        currentDemo = "";
        syncDemoButtons();
        saveTrips();
        renderTripTabs();
        runCheck(true);
      });
    });
    const addBtn = document.getElementById("addTripTabBtn");
    if (addBtn) {
      addBtn.addEventListener("click", () => openTripModal(null));
    }
  }

  function matchRouteIncidents(r, incidentsAll) {
    return (incidentsAll || [])
      .filter((i) => {
        if (i.is_cleared || i.severity === "low") return false;
        if (!r.is_custom && Array.isArray(i.corridors) && i.corridors.includes(r.id)) return true;
        if (r.is_custom && Array.isArray(r.incident_kws) && r.incident_kws.length > 0) {
          const txt = String(i.text || "");
          return r.incident_kws.some((kw) => kw && txt.includes(kw));
        }
        return false;
      })
      .sort((a, b) => {
        const rank = (x) => (x.severity === "high" ? 0 : x.is_accident ? 1 : 2);
        const diff = rank(a) - rank(b);
        if (diff !== 0) return diff;
        return (a.elapsed_minutes ?? 9999) - (b.elapsed_minutes ?? 9999);
      });
  }

  function getRouteStatusBadge(r, incidentsAll) {
    const extra = r.extra_min || 0;
    const routeIncs = matchRouteIncidents(r, incidentsAll);
    const hasSevere = routeIncs.some((i) => i.is_accident || i.severity === "high");
    const hasMinor = routeIncs.length > 0;
    const sp = r.speed_info;

    if (hasSevere || extra >= 15 || (sp && sp.min_kmh <= 20)) {
      return {
        cls: "bad",
        level: 2,
        text: extra > 0 ? `🔴 塞車 +${extra}分` : "🔴 撞車封線",
        incidents: routeIncs,
        extra_min: extra,
        speed_info: sp,
      };
    }
    if (hasMinor || extra >= 6 || (sp && sp.min_kmh <= 35)) {
      return {
        cls: "warn",
        level: 1,
        text: extra > 0 ? `🟡 慢車 +${extra}分` : "🟡 輕微慢車",
        incidents: routeIncs,
        extra_min: extra,
        speed_info: sp,
      };
    }
    return {
      cls: "ok",
      level: 0,
      text: "🟢 暢順",
      incidents: [],
      extra_min: 0,
      speed_info: sp,
    };
  }

  function buildDemoData(mode, hktDate) {
    const times = {
      crash: { tolo: [55, 29], tailam_shingmun: [34, 32], tailam_taiporoad: [37, 34], tmr_taiporoad: [44, 42] },
      busy: { tolo: [39, 29], tailam_shingmun: [35, 32], tailam_taiporoad: [38, 34], tmr_taiporoad: [45, 42] },
      clear: { tolo: [28, 29], tailam_shingmun: [32, 32], tailam_taiporoad: [34, 34], tmr_taiporoad: [42, 42] },
    }[mode];
    const demoMeta = {
      crash: ["模擬：吐露港車龍停滯", "#ef4444"],
      busy: ["模擬：慢線壞車較慢", "#f59e0b"],
      clear: ["模擬：路面暢順正常", "#22c55e"],
    }[mode];
    const demoSpeeds = {
      crash: {
        tolo: {
          avg_kmh: 54, min_kmh: 16, bottleneck_road: "吐露港公路近香港科學園",
          highest_kmh: 92, highest_road: "粉嶺公路近粉嶺站", lowest_kmh: 16, lowest_road: "吐露港公路近香港科學園",
          slow_cameras: [
            { key: "TDS90001", label: "吐露港公路近凱悅酒店", kmh: 16, cls: "bad" },
            { key: "TDS90002", label: "吐露港公路近賽馬會馬房", kmh: 34, cls: "warn" },
          ],
          segments: [
            { label: "新田公路", kmh: 84 }, { label: "粉嶺公路", kmh: 82 },
            { label: "吐露港公路", kmh: 16 }, { label: "沙田大埔道", kmh: 68 },
          ],
        },
        tailam_shingmun: {
          avg_kmh: 78, min_kmh: 66, bottleneck_road: "城門隧道公路",
          highest_kmh: 94, highest_road: "青朗公路近錦上路站", lowest_kmh: 66, lowest_road: "象鼻山路近愉景新城",
          slow_cameras: [],
          segments: [
            { label: "青朗／大欖", kmh: 86 }, { label: "汀九／屯公", kmh: 74 },
            { label: "象鼻山路", kmh: 78 }, { label: "城隧／大圍", kmh: 75 },
          ],
        },
        tailam_taiporoad: {
          avg_kmh: 74, min_kmh: 62, bottleneck_road: "呈祥道",
          highest_kmh: 94, highest_road: "青朗公路近錦上路站", lowest_kmh: 62, lowest_road: "呈祥道近清麗苑",
          slow_cameras: [],
          segments: [
            { label: "青朗／大欖", kmh: 86 }, { label: "汀九／屯公", kmh: 74 },
            { label: "荃灣路", kmh: 75 }, { label: "呈祥道", kmh: 62 },
          ],
        },
        tmr_taiporoad: {
          avg_kmh: 74, min_kmh: 58, bottleneck_road: "屯門公路近深井",
          highest_kmh: 89, highest_road: "屯門公路近大欖", lowest_kmh: 58, lowest_road: "屯門公路近深井",
          slow_cameras: [],
          segments: [
            { label: "元朗公路", kmh: 79 }, { label: "屯門公路", kmh: 76 },
            { label: "荃灣路", kmh: 75 }, { label: "呈祥道", kmh: 62 },
          ],
        },
      },
      busy: {
        tolo: {
          avg_kmh: 63, min_kmh: 32, bottleneck_road: "吐露港公路近馬料水",
          highest_kmh: 89, highest_road: "粉嶺公路近古洞", lowest_kmh: 32, lowest_road: "吐露港公路近馬料水",
          slow_cameras: [
            { key: "TDS90001", label: "吐露港公路近凱悅酒店", kmh: 32, cls: "warn" },
            { key: "AID90009", label: "大埔公路沙田段近瀝源邨", kmh: 44, cls: "warn" },
          ],
          segments: [
            { label: "新田公路", kmh: 82 }, { label: "粉嶺公路", kmh: 80 },
            { label: "吐露港公路", kmh: 34 }, { label: "沙田大埔道", kmh: 66 },
          ],
        },
        tailam_shingmun: {
          avg_kmh: 77, min_kmh: 66, bottleneck_road: "城門隧道公路",
          highest_kmh: 92, highest_road: "青朗公路近凹頭", lowest_kmh: 66, lowest_road: "屯門公路近汀九",
          slow_cameras: [],
          segments: [
            { label: "青朗／大欖", kmh: 84 }, { label: "汀九／屯公", kmh: 73 },
            { label: "象鼻山路", kmh: 77 }, { label: "城隧／大圍", kmh: 74 },
          ],
        },
        tailam_taiporoad: {
          avg_kmh: 73, min_kmh: 61, bottleneck_road: "呈祥道",
          highest_kmh: 92, highest_road: "青朗公路近凹頭", lowest_kmh: 61, lowest_road: "呈祥道近中華電力",
          slow_cameras: [],
          segments: [
            { label: "青朗／大欖", kmh: 84 }, { label: "汀九／屯公", kmh: 73 },
            { label: "荃灣路", kmh: 74 }, { label: "呈祥道", kmh: 61 },
          ],
        },
        tmr_taiporoad: {
          avg_kmh: 73, min_kmh: 58, bottleneck_road: "屯門公路近深井",
          highest_kmh: 88, highest_road: "元朗公路近唐人新村", lowest_kmh: 58, lowest_road: "屯門公路近深井",
          slow_cameras: [],
          segments: [
            { label: "元朗公路", kmh: 78 }, { label: "屯門公路", kmh: 75 },
            { label: "荃灣路", kmh: 74 }, { label: "呈祥道", kmh: 61 },
          ],
        },
      },
      clear: {
        tolo: {
          avg_kmh: 84, min_kmh: 74, bottleneck_road: "大埔公路沙田段",
          highest_kmh: 98, highest_road: "粉嶺公路近粉嶺遊樂場", lowest_kmh: 68, lowest_road: "大埔公路沙田段近瀝源邨",
          slow_cameras: [],
          segments: [
            { label: "新田公路", kmh: 84 }, { label: "粉嶺公路", kmh: 88 },
            { label: "吐露港公路", kmh: 86 }, { label: "沙田大埔道", kmh: 77 },
          ],
        },
        tailam_shingmun: {
          avg_kmh: 80, min_kmh: 70, bottleneck_road: "屯門公路近汀九",
          highest_kmh: 98, highest_road: "青朗公路近凹頭濾水廠", lowest_kmh: 66, lowest_road: "屯門公路近汀九",
          slow_cameras: [],
          segments: [
            { label: "青朗／大欖", kmh: 90 }, { label: "汀九／屯公", kmh: 73 },
            { label: "象鼻山路", kmh: 80 }, { label: "城隧／大圍", kmh: 79 },
          ],
        },
        tailam_taiporoad: {
          avg_kmh: 78, min_kmh: 69, bottleneck_road: "呈祥道",
          highest_kmh: 98, highest_road: "青朗公路近凹頭濾水廠", lowest_kmh: 68, lowest_road: "呈祥道近清麗苑",
          slow_cameras: [],
          segments: [
            { label: "青朗／大欖", kmh: 90 }, { label: "汀九／屯公", kmh: 73 },
            { label: "荃灣路", kmh: 79 }, { label: "呈祥道", kmh: 72 },
          ],
        },
        tmr_taiporoad: {
          avg_kmh: 77, min_kmh: 62, bottleneck_road: "屯門公路近深井",
          highest_kmh: 95, highest_road: "元朗公路近唐人新村路", lowest_kmh: 62, lowest_road: "屯門公路近汀九",
          slow_cameras: [],
          segments: [
            { label: "元朗公路", kmh: 80 }, { label: "屯門公路", kmh: 78 },
            { label: "荃灣路", kmh: 79 }, { label: "呈祥道", kmh: 72 },
          ],
        },
      },
    }[mode];

    const demoCamSpeeds = {
      SW113F: 72, BC101F: 84, BC102F: 82, FH104F: 85, FH706F: 88, ST701F: mode === "crash" ? 16 : mode === "busy" ? 34 : 80,
      AID90009: mode === "busy" ? 44 : 68, TDS90010: 75, ST112F: 70,
      TDS30006: 88, TDS30002: 86, AID03201: 90, TR105F: 74, TR101F: 72, AID09104: 78, AID09109: 75, AID09110: 76, AID09112: 74,
      TW120F: 79, AID05207: 75, AID07201: 70, K802F: 72,
      SW112F: 78, SW109F: 74, SW108F: 75, TDS91041: 68, TR706F: 76, TR119F: 80, TR116F: 75, TR107F: 74,
    };

    const routes = Object.values(BUILTIN_ROUTES).map((tpl) => {
      const [live, base] = times[tpl.id];
      const sp = demoSpeeds[tpl.id];
      return {
        ...tpl,
        duration_min: live,
        static_duration_min: base,
        extra_min: Math.max(0, live - base),
        speed_info: sp,
        toll: Engine.calcTunnelsToll(tpl.tunnels, hktDate, prefs.vehicleType || "private_car"),
        nav_links: buildGmapsNavLink(tpl.gmaps_url),
        slow_cameras: (sp.slow_cameras || []).map((c) => ({
          ...c,
          img_url: placeholderSvgDataUri(c.key, `${c.kmh} km/h`, c.cls === "bad" ? "#ef4444" : "#f59e0b"),
          alt_url: "",
        })),
        cameras: tpl.cameras.map((c) => ({
          ...c,
          kmh: demoCamSpeeds[c.key] ?? null,
          img_url: placeholderSvgDataUri(c.key, demoMeta[0], demoMeta[1]),
          alt_url: "",
        })),
      };
    });

    const t16 = new Date(hktDate.getTime() - 16 * 60000);
    const incidents =
      mode === "crash"
        ? [{ source: "運輸署（模擬）", time_display: formatHm(t16), elapsed_minutes: 16, severity: "high", is_accident: true, is_cleared: false, corridors: ["tolo"], text: "吐露港公路（往九龍方向）近香港科學園撞車封快中線，龍尾已過元洲仔。" }]
        : mode === "busy"
        ? [{ source: "運輸署（模擬）", time_display: formatHm(t16), elapsed_minutes: 9, severity: "medium", is_accident: false, is_cleared: false, corridors: ["tolo"], text: "吐露港公路（往九龍方向）近馬料水壞車，慢線受阻車流較慢。" }]
        : [];

    return {
      is_demo: true,
      demo_label: { crash: "🔴 模擬吐露港撞車", busy: "🟡 模擬慢車壞車", clear: "🟢 模擬全線暢順" }[mode],
      checked_at_display: formatHm(hktDate),
      sync_display: "",
      routes,
      incidents,
    };
  }

  function buildRoutesForTrip(trip, liveFeed, hktDate) {
    const bust = Date.now();
    const out = [];
    for (const ref of trip.routes || []) {
      if (!ref.is_custom && BUILTIN_ROUTES[ref.id]) {
        const tpl = BUILTIN_ROUTES[ref.id];
        const sp = liveFeed.route_speeds?.[tpl.id]?.yl_to_tw || null;
        const liveMin = sp && sp.live_min ? sp.live_min : tpl.baseline_minutes;
        const extraMin = sp && sp.extra_min != null ? sp.extra_min : 0;
        const slowCams = (sp?.slow_cameras || []).map((c) => ({
          ...c,
          img_url: `https://tdcctv.data.one.gov.hk/${c.key}.JPG?t=${bust}`,
          alt_url: `https://tdcctv.data.one.gov.hk/image?key=${encodeURIComponent(c.key)}&t=${bust}`,
        }));
        const cams = tpl.cameras.map((c) => ({
          ...c,
          kmh: liveFeed.camera_speeds?.[c.key] ?? null,
          img_url: `https://tdcctv.data.one.gov.hk/${c.key}.JPG?t=${bust}`,
          alt_url: `https://tdcctv.data.one.gov.hk/image?key=${encodeURIComponent(c.key)}&t=${bust}`,
        }));
        out.push({
          ...tpl,
          duration_min: liveMin,
          static_duration_min: tpl.baseline_minutes,
          extra_min: extraMin,
          speed_info: sp,
          toll: Engine.calcTunnelsToll(tpl.tunnels, hktDate, prefs.vehicleType || "private_car"),
          nav_links: buildGmapsNavLink(tpl.gmaps_url, (tpl.tunnels || []).length === 0),
          slow_cameras: slowCams,
          cameras: cams,
        });
      } else if (ref.is_custom) {
        // Auto-heal toll detection ONLY for legacy saved routes missing the tunnels array
        // (never overwrite a verified geometric tunnels=[] $0 free route!)
        let effectiveRef = ref;
        if (!Array.isArray(ref.tunnels) && Engine.detectTunnelsFromText) {
          const detText = (ref.ordered_detectors || []).map((d) => d[1] || "").join(" ");
          const healedTunnels = Engine.detectTunnelsFromText(detText, ref.name || "");
          effectiveRef = { ...ref, tunnels: healedTunnels, avoid_tolls: healedTunnels.length === 0 };
        }
        const ev = Engine.evaluateCustomRoute(effectiveRef, liveFeed.all_speeds, hktDate, bust);
        const hasToll = (effectiveRef.tunnels || []).length > 0;
        const shouldAvoidTolls = !hasToll;
        out.push({
          ...effectiveRef,
          duration_min: ev.liveMin,
          static_duration_min: effectiveRef.baseline_minutes || 30,
          extra_min: ev.extraMin,
          speed_info: ev.speedInfo,
          toll: ev.toll,
          nav_links: buildGmapsNavLink(effectiveRef.gmaps_url, shouldAvoidTolls),
          slow_cameras: ev.slowCameras,
          cameras: ev.cameras,
        });
      }
    }
    return out;
  }

  const openParkingRouteIds = new Set();
  const parkingCache = new Map();
  const openCamRouteIds = new Set();
  const enforcementCamCache = new Map();
  const openToiletRouteIds = new Set();
  const toiletRouteCache = new Map();
  const toiletModeByRoute = new Map(); // route.id -> "shortest" | "along"
  const tracedPolyCache = new Map();

  const BUILTIN_ROUTE_STOPS = {
    tolo: [
      { lat: 22.430695, lng: 114.037303 },
      { lat: 22.4955, lng: 114.1285 },
      { lat: 22.4265, lng: 114.2055 },
      { lat: 22.38224, lng: 114.18775 },
      { lat: 22.371979, lng: 114.175043 },
      { lat: 22.374391, lng: 114.173452 },
    ],
    tailam_shingmun: [
      { lat: 22.430674, lng: 114.037327 },
      { lat: 22.4232, lng: 114.0643 },
      { lat: 22.3821, lng: 114.1422 },
      { lat: 22.374391, lng: 114.173452 },
    ],
    tailam_taiporoad: [
      { lat: 22.43069, lng: 114.037329 },
      { lat: 22.4232, lng: 114.0643 },
      { lat: 22.353589, lng: 114.157281 },
      { lat: 22.374391, lng: 114.173452 },
    ],
    tmr_taiporoad: [
      { lat: 22.43069, lng: 114.037329 },
      { lat: 22.3694, lng: 114.0012 },
      { lat: 22.353589, lng: 114.157281 },
      { lat: 22.374391, lng: 114.173452 },
    ],
  };

  async function getPolylineForRoute(route) {
    if (!route) return null;
    const polyKey = `${route.id}|${route.gmaps_url || ""}`;
    if (tracedPolyCache.has(polyKey)) return tracedPolyCache.get(polyKey);
    let stops = null;
    if (!route.is_custom && BUILTIN_ROUTE_STOPS[route.id]) {
      stops = BUILTIN_ROUTE_STOPS[route.id];
    } else if (Array.isArray(route.eta_stops) && route.eta_stops.length >= 2) {
      stops = route.eta_stops.map(([lat, lng]) => ({ lat, lng }));
    } else if (route.gmaps_url) {
      const parsed = await Engine.expandAndParseMapsUrl(route.gmaps_url);
      stops = parsed.stops;
    }
    if (!stops || stops.length < 2) return null;
    const avoidTolls = typeof route.avoid_tolls === "boolean" ? route.avoid_tolls : !(route.tunnels && route.tunnels.length > 0);
    const traced = await Engine.traceDrivingRoute(stops, avoidTolls);
    if (traced && Array.isArray(traced.polyline) && traced.polyline.length >= 2) {
      tracedPolyCache.set(polyKey, traced.polyline);
      return traced.polyline;
    }
    return null;
  }

  async function resolveEnforcementCamsForRoute(route) {
    if (!route) return [];
    if (Array.isArray(route.enforcement_cams) && route.enforcement_ver === ENFORCEMENT_MATCH_VER) {
      return route.enforcement_cams;
    }
    const cacheKey = `${ENFORCEMENT_MATCH_VER}|${route.id}|${route.gmaps_url || ""}`;
    if (enforcementCamCache.has(cacheKey)) return enforcementCamCache.get(cacheKey);

    const [allCams, poly] = await Promise.all([Engine.fetchEnforcementCameras(), getPolylineForRoute(route)]);
    if (!poly) return [];
    const matched = Engine.matchEnforcementCameras(poly, allCams);
    enforcementCamCache.set(cacheKey, matched);
    return matched;
  }

  function buildToiletWaypointNavHref(toiletLat, toiletLng, destCoord) {
    const tStr = `${toiletLat.toFixed(6)},${toiletLng.toFixed(6)}`;
    let pathAndQuery;
    if (destCoord && destCoord.lat && destCoord.lng) {
      const dStr = `${destCoord.lat.toFixed(6)},${destCoord.lng.toFixed(6)}`;
      // Omit origin= so Google Maps uses driver's live current location -> Toilet (waypoint) -> Destination!
      pathAndQuery = `www.google.com/maps/dir/?api=1&destination=${dStr}&waypoints=${tStr}&travelmode=driving`;
    } else {
      pathAndQuery = `www.google.com/maps/dir/?api=1&destination=${tStr}&travelmode=driving`;
    }
    if (isAndroid()) {
      return {
        href: `intent://${pathAndQuery}#Intent;scheme=https;action=android.intent.action.VIEW;package=com.google.android.apps.maps;end`,
        use_blank: false,
      };
    }
    return { href: `https://${pathAndQuery}`, use_blank: true };
  }

  function buildMiniRouteMapSvg(polyline, starLat, starLng) {
    if (!Array.isArray(polyline) || polyline.length < 2) return "";
    // Downsample polyline to ~42 points for crisp ultra-lightweight SVG
    const step = Math.max(1, Math.floor(polyline.length / 42));
    const pts = [];
    for (let i = 0; i < polyline.length; i += step) pts.push(polyline[i]);
    const lastPt = polyline[polyline.length - 1];
    if (pts[pts.length - 1] !== lastPt) pts.push(lastPt);

    let minLat = starLat, maxLat = starLat, minLng = starLng, maxLng = starLng;
    for (const [la, lo] of pts) {
      if (la < minLat) minLat = la;
      if (la > maxLat) maxLat = la;
      if (lo < minLng) minLng = lo;
      if (lo > maxLng) maxLng = lo;
    }

    const W = 68, H = 58, PAD = 9;
    const cosLat = Math.cos((((minLat + maxLat) * 0.5) * Math.PI) / 180);
    const spanX = Math.max(0.002, (maxLng - minLng) * cosLat);
    const spanY = Math.max(0.002, maxLat - minLat);
    const scale = Math.min((W - PAD * 2) / spanX, (H - PAD * 2) / spanY);
    const drawnW = spanX * scale;
    const drawnH = spanY * scale;
    const offX = (W - drawnW) / 2;
    const offY = (H - drawnH) / 2;

    const toXY = (la, lo) => [
      offX + (lo - minLng) * cosLat * scale,
      offY + (maxLat - la) * scale,
    ];

    const polyStr = pts
      .map(([la, lo]) => {
        const [x, y] = toXY(la, lo);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");

    const [sx, sy] = toXY(pts[0][0], pts[0][1]);
    const [ex, ey] = toXY(lastPt[0], lastPt[1]);
    const [tx, ty] = toXY(starLat, starLng);

    // Find nearest point on rendered polyline for dashed detour connector
    let nearX = sx, nearY = sy, bestD2 = Infinity;
    for (const [la, lo] of pts) {
      const [px, py] = toXY(la, lo);
      const d2 = (px - tx) * (px - tx) + (py - ty) * (py - ty);
      if (d2 < bestD2) {
        bestD2 = d2;
        nearX = px;
        nearY = py;
      }
    }

    // 5-point star centered at (tx, ty) with outer radius 6.2, inner radius 2.7
    const starPts = [];
    for (let k = 0; k < 10; k++) {
      const ang = (-Math.PI / 2) + (k * Math.PI) / 5;
      const r = k % 2 === 0 ? 6.4 : 2.8;
      starPts.push(`${(tx + Math.cos(ang) * r).toFixed(1)},${(ty + Math.sin(ang) * r).toFixed(1)}`);
    }

    return `<svg class="toilet-minimap-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
      <line x1="0" y1="${H / 2}" x2="${W}" y2="${H / 2}" class="mm-grid"/>
      <line x1="${W / 2}" y1="0" x2="${W / 2}" y2="${H}" class="mm-grid"/>
      <polyline points="${polyStr}" class="mm-route-glow"/>
      <polyline points="${polyStr}" class="mm-route"/>
      <line x1="${nearX.toFixed(1)}" y1="${nearY.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}" class="mm-detour"/>
      <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="2.6" class="mm-start"/>
      <circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="2.6" class="mm-end"/>
      <polygon points="${starPts.join(" ")}" class="mm-star"/>
    </svg>`;
  }

  async function renderToiletSection(route, blockEl, btnEl) {
    if (!blockEl) return;
    const cacheKey = `v3|${route.id}|${route.gmaps_url || ""}`;
    let data = toiletRouteCache.get(cacheKey);
    let poly = tracedPolyCache.get(`${route.id}|${route.gmaps_url || ""}`) || null;
    if (!data || !poly) {
      blockEl.innerHTML = `<div class="parking-loading">⏳ 正在搜尋全段公廁並計算實際兜路分鐘...</div>`;
      try {
        poly = await getPolylineForRoute(route);
        if (!poly) throw new Error("未能取得路線軌跡");
        if (!data) {
          data = await Engine.rankRouteToiletsByDetour(poly);
          toiletRouteCache.set(cacheKey, data);
        }
      } catch (err) {
        blockEl.innerHTML = `<div class="parking-empty">⚠️ 暫時未能載入沿途公廁資料（${escapeHtml(String(err?.message || err))}）<button class="mini-action-btn primary toilet-retry-btn" type="button" style="margin-left:8px;">🔄 重試</button></div>`;
        const retryBtn = blockEl.querySelector(".toilet-retry-btn");
        if (retryBtn) retryBtn.addEventListener("click", () => renderToiletSection(route, blockEl, btnEl));
        return;
      }
    }

    if (btnEl) {
      const isOpen = openToiletRouteIds.has(route.id);
      btnEl.textContent = isOpen ? `🚻 收起 ▴` : `🚻 公廁 ▾`;
    }

    const mode = toiletModeByRoute.get(route.id) || "shortest";
    const list = mode === "along" ? data.along || [] : data.shortest || [];
    const zoneNames = ["前段", "前段", "中前段", "中前段", "中後段", "中後段", "尾段", "尾段"];

    const modeBarHtml = `
      <div class="toilet-mode-row">
        <button class="toilet-mode-btn ${mode === "shortest" ? "active" : ""}" type="button" data-tmode="shortest">🚻 公廁（兜路最少）</button>
        <button class="toilet-mode-btn ${mode === "along" ? "active" : ""}" type="button" data-tmode="along">🚻 公廁（沿途各段）</button>
      </div>`;

    let bodyHtml = "";
    if (!list || list.length === 0) {
      bodyHtml = `<div class="parking-empty">此路線附近暫未找到合適嘅公廁。</div>`;
    } else {
      const destCoord = Engine.extractDestCoord ? Engine.extractDestCoord(route) : null;
      const circledNums = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧"];
      const itemsHtml = list
        .slice(0, 8)
        .map((item, idx) => {
          const num = circledNums[idx] || `${idx + 1}.`;
          const extraMin = Math.max(1, Number(item.extra_min) || 1);
          const detCls = extraMin <= 2 ? "ok" : extraMin <= 5 ? "warn" : "bad";
          const zoneTag =
            typeof item.zone === "number" && zoneNames[item.zone]
              ? `<span class="toilet-zone-tag">${zoneNames[item.zone]}</span>`
              : "";
          const openTag = item.open ? `<span class="toilet-open-tag">${escapeHtml(item.open)}</span>` : "";
          const mapLink = buildMapPinHref(item.t[0], item.t[1]);
          const svLink = buildStreetViewHref(item.t[0], item.t[1]);
          const navLink = buildToiletWaypointNavHref(item.t[0], item.t[1], destCoord);
          const miniMapSvg = buildMiniRouteMapSvg(poly, item.t[0], item.t[1]);
          return `
            <div class="toilet-card-item">
              <a class="toilet-minimap-link" href="${escapeHtml(mapLink.href)}" ${mapLink.use_blank ? 'target="_blank" rel="noopener"' : ""} title="點擊開啟 Google Maps 位置">${miniMapSvg}</a>
              <div class="toilet-card-body">
                <div class="enf-cam-top">${num} ${zoneTag}<span class="toilet-detour-badge dt-${detCls}">🚻 兜路約 +${extraMin} 分</span>${openTag}</div>
                <div class="enf-cam-label">${escapeHtml(item.name)}</div>
                ${item.addr ? `<div class="parking-meta">${escapeHtml(item.addr)}</div>` : ""}
                <div class="toilet-card-actions">
                  <a class="enf-act-btn sv" href="${escapeHtml(svLink.href)}" ${svLink.use_blank ? 'target="_blank" rel="noopener"' : ""}>👁️ 街景</a>
                  <a class="enf-act-btn map" href="${escapeHtml(navLink.href)}" ${navLink.use_blank ? 'target="_blank" rel="noopener"' : ""}>🧭 經此去</a>
                </div>
              </div>
            </div>`;
        })
        .join("");
      bodyHtml = `<div class="parking-list">${itemsHtml}</div>`;
    }

    const noteTxt =
      mode === "along"
        ? "沿住起點(綠點) ➔ 終點(紅點)各路段各揀 1 個兜路最短公廁（最多 8 個，★ 為兜路位置，撳縮圖可開地圖）。"
        : "全段按額外兜路分鐘由短至長排頭 8 個（綠點起點 ➔ 紅點終點，★ 為兜路位置，撳縮圖可開地圖）。";

    blockEl.innerHTML = `${modeBarHtml}${bodyHtml}<div class="enf-footnote">${noteTxt}</div>`;

    blockEl.querySelectorAll("[data-tmode]").forEach((mBtn) => {
      mBtn.addEventListener("click", () => {
        const nextMode = mBtn.dataset.tmode === "along" ? "along" : "shortest";
        if (nextMode === mode) return;
        toiletModeByRoute.set(route.id, nextMode);
        renderToiletSection(route, blockEl, btnEl);
      });
    });
  }

  function formatConciseCamLabel(raw) {
    let s = String(raw || "").trim();
    s = s.replace(/\s*[（(][^）)]*(?:行|方向|向[^）)]*)[）)]\s*/g, " ").trim();
    s = s.replace(/鄰近燈柱\s*[A-Za-z0-9\-]+\s*[（(]([^）)]+)[）)]/g, " · $1");
    s = s.replace(/鄰近燈柱\s*([A-Za-z0-9\-]+)/g, " · 燈柱 $1");
    s = s.replace(/\s*(?:鄰近|近)\s*/g, " · ");
    s = s.replace(/\s*與\s*([^交]+?)交界/g, " 交界 $1");
    s = s.replace(/\s*·\s*·\s*/g, " · ").replace(/^\s*·\s*|\s*·\s*$/g, "").replace(/\s{2,}/g, " ").trim();
    return s || String(raw || "").trim();
  }

  function buildMapPinHref(lat, lng) {
    const web = `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(6)},${lng.toFixed(6)}`;
    if (isAndroid()) {
      return {
        href: `intent://www.google.com/maps/search/?api=1&query=${lat.toFixed(6)},${lng.toFixed(6)}#Intent;scheme=https;action=android.intent.action.VIEW;package=com.google.android.apps.maps;end`,
        use_blank: false,
      };
    }
    return { href: web, use_blank: true };
  }

  function buildStreetViewHref(lat, lng) {
    const web = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat.toFixed(6)},${lng.toFixed(6)}`;
    if (isAndroid()) {
      return {
        href: `intent:cbll=${lat.toFixed(6)},${lng.toFixed(6)}#Intent;scheme=google.streetview;action=android.intent.action.VIEW;package=com.google.android.apps.maps;end`,
        use_blank: false,
      };
    }
    return { href: web, use_blank: true };
  }

  async function renderCamSection(route, blockEl, btnEl) {
    if (!blockEl) return;
    const cacheKey = `${ENFORCEMENT_MATCH_VER}|${route.id}|${route.gmaps_url || ""}`;
    const hasImmediate =
      (Array.isArray(route.enforcement_cams) && route.enforcement_ver === ENFORCEMENT_MATCH_VER) ||
      enforcementCamCache.has(cacheKey);
    if (!hasImmediate) {
      blockEl.innerHTML = `<div class="parking-loading">⏳ 正在比對運輸署全港固定快相及衝紅燈相機（只計同方向）...</div>`;
    }
    let cams = [];
    try {
      cams = await resolveEnforcementCamsForRoute(route);
    } catch (err) {
      blockEl.innerHTML = `<div class="parking-empty">⚠️ 暫時未能載入快相機資料（${escapeHtml(String(err?.message || err))}）<button class="mini-action-btn primary cam-retry-btn" type="button" style="margin-left:8px;">🔄 重試</button></div>`;
      const retryBtn = blockEl.querySelector(".cam-retry-btn");
      if (retryBtn) retryBtn.addEventListener("click", () => renderCamSection(route, blockEl, btnEl));
      return;
    }

    if (btnEl) {
      const isOpen = openCamRouteIds.has(route.id);
      btnEl.textContent = isOpen ? `📸 收起 ▴` : `📸 快相(${cams.length}) ▾`;
    }

    const secCnt = cams.filter((c) => c.kind === "sec").length;
    const rlcCnt = cams.filter((c) => c.kind === "rlc").length;
    const headHtml = `
      <div class="parking-head">
        <span class="cam-section-title">📸 沿途執法相機（起點 ➔ 終點 · 快相 ${secCnt} · 衝燈 ${rlcCnt}）</span>
      </div>`;

    if (cams.length === 0) {
      blockEl.innerHTML = `${headHtml}<div class="parking-empty">此路線同方向暫無運輸署固定快相機箱或衝紅燈攝影機（仍請留意限速及臨時執法）。</div>`;
      return;
    }

    const circledNums = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩", "⑪", "⑫", "⑬", "⑭", "⑮", "⑯", "⑰", "⑱", "⑲", "⑳"];
    const itemsHtml = cams
      .map((c, idx) => {
        const num = circledNums[idx] || `${idx + 1}.`;
        const badgeHtml =
          c.kind === "sec"
            ? `<span class="enf-badge sec">📷 快相${c.limit ? ` ${c.limit}` : ""}</span>`
            : `<span class="enf-badge rlc">🚦 衝紅燈</span>`;
        const shortLabel = formatConciseCamLabel(c.label);
        const mapLink = buildMapPinHref(c.lat, c.lng);
        const svLink = buildStreetViewHref(c.lat, c.lng);
        return `
          <div class="enf-cam-item">
            <div class="enf-cam-left">
              <div class="enf-cam-top">${num} ${badgeHtml}</div>
              <div class="enf-cam-label">${escapeHtml(shortLabel)}</div>
            </div>
            <div class="enf-cam-actions">
              <a class="enf-act-btn map" href="${escapeHtml(mapLink.href)}" ${mapLink.use_blank ? 'target="_blank" rel="noopener"' : ""}>📍 地圖</a>
              <a class="enf-act-btn sv" href="${escapeHtml(svLink.href)}" ${svLink.use_blank ? 'target="_blank" rel="noopener"' : ""}>👁️ 街景</a>
            </div>
          </div>`;
      })
      .join("");

    blockEl.innerHTML = `${headHtml}<div class="parking-list">${itemsHtml}</div><div class="enf-footnote">資料來源：香港運輸署固定快相機箱及衝紅燈系統（不含警方臨時雷射槍及隧道管內鏡頭）。</div>`;
  }

  function mapVehicleToParkingType(vId) {
    if (vId === "motorcycle") return "motorCycle";
    if (vId === "goods") return "LGV";
    if (vId === "bus") return "coach";
    return "privateCar";
  }

  function parkingVehicleLabel(pType) {
    if (pType === "motorCycle") return "電單車";
    if (pType === "LGV") return "輕型貨車";
    if (pType === "coach") return "旅遊巴";
    return "私家車";
  }

  function buildPointNavHref(lat, lng) {
    const web = `https://www.google.com/maps/dir/?api=1&destination=${lat.toFixed(6)},${lng.toFixed(6)}&travelmode=driving`;
    if (isAndroid()) {
      return {
        href: `intent://www.google.com/maps/dir/?api=1&destination=${lat.toFixed(6)},${lng.toFixed(6)}&travelmode=driving#Intent;scheme=https;action=android.intent.action.VIEW;package=com.google.android.apps.maps;end`,
        use_blank: false,
      };
    }
    return { href: web, use_blank: true };
  }

  function formatDistM(m) {
    if (m >= 1000) return `${(m / 1000).toFixed(1)} km`;
    return `${m} m`;
  }

  async function renderParkingSection(route, blockEl, forceRefresh = false) {
    if (!blockEl) return;
    const coord = Engine.extractDestCoord ? Engine.extractDestCoord(route) : null;
    if (!coord) {
      blockEl.innerHTML = `<div class="parking-empty">⚠️ 未能從此路線取得終點座標，請重新貼上完整 Google Maps 連結。</div>`;
      return;
    }

    const pType = mapVehicleToParkingType(prefs.vehicleType || "private_car");
    const vLabel = parkingVehicleLabel(pType);
    const cacheKey = `${coord.lat.toFixed(4)},${coord.lng.toFixed(4)}|${pType}`;
    const cached = parkingCache.get(cacheKey);
    const nowTs = Date.now();

    let payload = null;
    if (!forceRefresh && cached && nowTs - cached.ts < 60000) {
      payload = cached.data;
    } else {
      blockEl.innerHTML = `<div class="parking-loading">⏳ 正在查詢終點附近運輸署實時空置車位（${escapeHtml(vLabel)}）...</div>`;
      try {
        payload = await Engine.fetchNearbyParking(coord.lat, coord.lng, pType);
        parkingCache.set(cacheKey, { ts: Date.now(), data: payload });
      } catch (err) {
        blockEl.innerHTML = `<div class="parking-empty">⚠️ 暫時未能載入終點車位資料（${escapeHtml(String(err?.message || err))}）<button class="mini-action-btn primary parking-retry-btn" type="button" style="margin-left:8px;">🔄 重試</button></div>`;
        const retryBtn = blockEl.querySelector(".parking-retry-btn");
        if (retryBtn) retryBtn.addEventListener("click", () => renderParkingSection(route, blockEl, true));
        return;
      }
    }

    const parks = Array.isArray(payload?.parks) ? payload.parks : [];
    const radiusTxt = payload?.radius_m >= 1000 ? `${(payload.radius_m / 1000).toFixed(1)} 公里` : `${payload?.radius_m || 800} 米`;
    const headHtml = `
      <div class="parking-head">
        <span class="parking-title">🅿️ 終點 ${radiusTxt} 內實時車位（${escapeHtml(vLabel)}）</span>
        <button class="parking-refresh-btn" type="button">🔄 刷新</button>
      </div>`;

    if (parks.length === 0) {
      blockEl.innerHTML = `${headHtml}<div class="parking-empty">終點 ${radiusTxt} 內暫無接入政府實時車位系統嘅停車場（多數私人屋苑／村屋／露天場未有提供實時空位）。</div>`;
    } else {
      const itemsHtml = parks
        .map((p) => {
          const nav = buildPointNavHref(p.lat, p.lng);
          const metaParts = [formatDistM(p.dist_m)];
          if (p.height_m) metaParts.push(`限高 ${p.height_m}m`);
          if (p.vacancy_ev != null && p.vacancy_ev > 0) metaParts.push(`⚡EV ${p.vacancy_ev}`);
          const subText = p.address ? `${metaParts.join(" · ")} · ${p.address}` : metaParts.join(" · ");
          const dot = p.status === "ok" ? "🟢" : p.status === "low" ? "🟡" : p.status === "full" || p.status === "closed" ? "🔴" : "⚪";
          return `
            <div class="parking-item">
              <div class="parking-item-left">
                <div class="parking-name">${escapeHtml(p.name)}</div>
                <div class="parking-meta">${escapeHtml(subText)}</div>
              </div>
              <div class="parking-item-right">
                <span class="parking-vac-badge st-${escapeHtml(p.status)}">${dot} ${escapeHtml(p.status_label)}</span>
                <a class="parking-nav-btn" href="${escapeHtml(nav.href)}" ${nav.use_blank ? 'target="_blank" rel="noopener"' : ""}>🧭 導航</a>
              </div>
            </div>`;
        })
        .join("");
      blockEl.innerHTML = `${headHtml}<div class="parking-list">${itemsHtml}</div>`;
    }

    const refBtn = blockEl.querySelector(".parking-refresh-btn");
    if (refBtn) refBtn.addEventListener("click", () => renderParkingSection(route, blockEl, true));
  }

  function renderResult(data) {
    const staleFeedMin =
      !data.is_demo && !data.is_offline && data.sync_iso && Number.isFinite(Date.parse(data.sync_iso))
        ? Math.floor((Date.now() - Date.parse(data.sync_iso)) / 60000)
        : 0;
    els.lastCheckedText.innerHTML = data.is_demo
      ? "模擬模式"
      : data.is_offline
      ? `⚠️ 網絡中斷 · ${data.sync_display ? `顯示 ${escapeHtml(data.sync_display)} 舊資料` : "顯示基準車程"}`
      : staleFeedMin >= 20
      ? `⚠️ 數據延遲 ${staleFeedMin} 分鐘（${escapeHtml(data.sync_display || "")}）${prefs.autoMonitor ? ` · <span id="countdownSpan">${monitorCountdown}s</span>` : ""}`
      : prefs.autoMonitor
      ? `<span class="monitor-dot"></span>${data.checked_at_display} 更新 · <span id="countdownSpan">${monitorCountdown}s</span>`
      : `${data.checked_at_display} 更新`;

    if (data.is_demo) {
      els.demoActiveText.textContent = `測試中：${data.demo_label}`;
      els.demoActiveBar.classList.add("show");
    } else {
      els.demoActiveBar.classList.remove("show");
    }

    const routes = data.routes || [];
    if (routes.length === 0) {
      if (isQuickMode()) {
        els.routesList.innerHTML = "";
        els.footerMeta.textContent = `${APP_VERSION} · 貼上 Google Maps 分享連結即睇實時車速、隧道費及 CCTV`;
        return;
      }
      els.routesList.innerHTML = `
        <div class="empty-trip-card">
          <p>呢個行程仲未有行車路線。<br/>撳下面貼上 Google Maps 分享連結（最多可加 ${MAX_ROUTES_PER_TRIP} 條），即刻自動配對全港實時車速同高清 CCTV！</p>
          <button class="save-btn" id="emptyAddRouteBtn" style="margin-top:0;">➕ 加入第一條行車路線</button>
        </div>`;
      const btn = document.getElementById("emptyAddRouteBtn");
      if (btn) btn.addEventListener("click", openAddRouteModal);
      els.footerMeta.textContent = `${APP_VERSION} · 全港運輸署實時數據`;
      return;
    }

    const incidentsAll = data.incidents || [];
    const evaluated = routes.map((r) => {
      const badge = getRouteStatusBadge(r, incidentsAll);
      const rankScore = r.duration_min + (badge.level === 2 ? 25 : badge.level === 1 ? 4 : 0);
      return { route: r, badge, rankScore };
    });

    // Fastest-first dynamic sorting (smooth shortest route always at top!)
    evaluated.sort((a, b) => {
      if (a.rankScore !== b.rankScore) return a.rankScore - b.rankScore;
      if (a.route.duration_min !== b.route.duration_min) return a.route.duration_min - b.route.duration_min;
      return (a.route.toll?.total_hkd || 0) - (b.route.toll?.total_hkd || 0);
    });

    const showBestTag = !isQuickMode() && evaluated.length > 1;
    const bestRouteId = evaluated[0].route.id;

    function buildSpeedGridHtml(r) {
      const sp = r.speed_info;
      if (!sp || !Array.isArray(sp.segments) || sp.segments.length === 0) {
        return `<div class="speed-grid-tr"><div class="speed-cell ext"><div class="speed-ext-road" style="color:#64748b;">此路線暫無主要幹道探測器</div></div></div>`;
      }
      const segCells = sp.segments
        .slice(0, 4)
        .map((s) => {
          const cls = speedColorClass(s.kmh);
          const val = s.kmh != null ? `${s.kmh}<span class="speed-unit">km/h</span>` : "--";
          return `<div class="speed-cell"><div class="speed-seg-label">${escapeHtml(s.label)}</div><div class="speed-seg-val ${cls}">${val}</div></div>`;
        })
        .join("");

      const validSegs = sp.segments.filter((s) => s.kmh != null);
      const fallbackHi = validSegs.length ? validSegs.reduce((a, b) => (b.kmh > a.kmh ? b : a)) : null;
      const fallbackLo = validSegs.length ? validSegs.reduce((a, b) => (b.kmh < a.kmh ? b : a)) : null;

      const hiKmh = sp.highest_kmh != null ? sp.highest_kmh : fallbackHi ? fallbackHi.kmh : null;
      const hiRoad = Engine.shortenSpotName(sp.highest_road || (fallbackHi ? fallbackHi.label : ""));
      const loKmh = sp.lowest_kmh != null ? sp.lowest_kmh : sp.min_kmh != null ? sp.min_kmh : fallbackLo ? fallbackLo.kmh : null;
      const loRoad = Engine.shortenSpotName(sp.lowest_road || sp.bottleneck_road || (fallbackLo ? fallbackLo.label : ""));

      const hiCls = speedColorClass(hiKmh);
      const loCls = speedColorClass(loKmh);
      const hiVal = hiKmh != null ? `${hiKmh}<span class="speed-unit">km/h</span>` : "--";
      const loVal = loKmh != null ? `${loKmh}<span class="speed-unit">km/h</span>` : "--";

      const hiRow = `<div class="speed-cell ext hi" title="全程最高：${escapeHtml(sp.highest_road || hiRoad)}"><div class="speed-ext-left"><span class="speed-ext-tag">▲高</span><span class="speed-ext-road">${escapeHtml(hiRoad || "最高")}</span></div><div class="speed-seg-val ${hiCls}">${hiVal}</div></div>`;
      const loRow = `<div class="speed-cell ext lo ${loCls === "bad" ? "bad" : ""}" title="全程最低：${escapeHtml(sp.lowest_road || loRoad)}"><div class="speed-ext-left"><span class="speed-ext-tag">▼低</span><span class="speed-ext-road">${escapeHtml(loRoad || "最低")}</span></div><div class="speed-seg-val ${loCls}">${loVal}</div></div>`;
      return `<div class="speed-grid-tr">${segCells}${hiRow}${loRow}</div>`;
    }

    function buildEvidenceHtml(r, badge) {
      if (badge.cls === "ok") return "";
      const bulletItems = [];
      (badge.incidents || []).forEach((inc, idx) => {
        const freshness =
          inc.elapsed_minutes != null
            ? inc.elapsed_minutes <= 15
              ? `・啱啱 ${inc.elapsed_minutes} 分鐘前`
              : `・${inc.elapsed_minutes} 分鐘前`
            : "";
        const t = inc.time_display ? `${inc.time_display}${freshness}` : "";
        const srcTag = `[${escapeHtml(inc.source || "即時消息")}${t ? " " + escapeHtml(t) : ""}]`;
        const href = resolveIncidentUrl(inc);
        if (idx === 0) {
          bulletItems.push(
            `<li class="evidence-primary-item"><span class="primary-star">★ 最主要觸發：</span><span class="evidence-tag">${srcTag}</span><a class="evidence-link" href="${escapeHtml(href)}" target="_blank" rel="noopener">${escapeHtml(inc.text)} ↗</a></li>`
          );
        } else {
          bulletItems.push(
            `<li><span class="evidence-tag">${srcTag}</span><a class="evidence-link" href="${escapeHtml(href)}" target="_blank" rel="noopener">${escapeHtml(inc.text)} ↗</a></li>`
          );
        }
      });

      if ((badge.incidents || []).length === 0 && badge.speed_info) {
        const sp = badge.speed_info;
        bulletItems.push(
          `<li class="evidence-primary-item"><span class="primary-star">★ 最主要觸發：</span>運輸署實時探測器偵測 <strong>${escapeHtml(sp.bottleneck_road || r.short_name)}</strong> 車速跌至 <strong>${sp.min_kmh} km/h</strong>（預計多 +${badge.extra_min} 分鐘）。</li>`
        );
      } else if ((badge.incidents || []).length === 0 && badge.extra_min >= 6) {
        bulletItems.push(
          `<li class="evidence-primary-item"><span class="primary-star">★ 最主要觸發：</span>即時偵測此路線比平時慢 <strong>+${badge.extra_min} 分鐘</strong>。</li>`
        );
      }

      buildVerifyLinksForRoute(r).forEach((lnk) => {
        bulletItems.push(
          `<li><span class="evidence-tag">[${escapeHtml(lnk.tag)}]</span><a class="evidence-link" href="${escapeHtml(lnk.url)}" target="_blank" rel="noopener">${escapeHtml(lnk.label)} ↗</a></li>`
        );
      });

      const title = badge.cls === "bad" ? "🚨 撞車／嚴重擠塞證據（★ 為最主要原因）：" : "⚠️ 慢車／受阻證據（★ 為最主要原因）：";
      return `<div class="route-evidence-block ${badge.cls}"><div class="route-evidence-title">${title}</div><ul class="evidence-bullets">${bulletItems.join("")}</ul></div>`;
    }

    function renderCctvCardHtml(cam, isSlowRow) {
      const kmh = cam.kmh;
      const spCls = speedColorClass(kmh);
      const spDot = spCls === "bad" ? "🔴" : spCls === "warn" ? "🟡" : spCls === "ok" ? "🟢" : "";
      const speedText = kmh != null ? `${spDot} ${kmh} km/h` : "— 附近無測速";
      const displayLabel = isSlowRow ? Engine.shortenSpotName(cam.label) : cam.label;
      const modalTitle = kmh != null ? `${displayLabel}（${kmh} km/h）` : displayLabel;
      const cardCls = isSlowRow
        ? spCls === "bad"
          ? "cctv-card alert-bad"
          : "cctv-card alert-warn"
        : "cctv-card";
      return `
        <div class="${cardCls}" data-img="${escapeHtml(cam.img_url)}" data-alt="${escapeHtml(cam.alt_url || "")}" data-label="${escapeHtml(modalTitle)}">
          <img src="${escapeHtml(cam.img_url)}" alt="${escapeHtml(displayLabel)}" referrerpolicy="no-referrer" loading="lazy"
               data-key="${escapeHtml(cam.key)}" data-alt="${escapeHtml(cam.alt_url || "")}" data-step="0" />
          <div class="cctv-caption">
            <div class="cctv-cap-road">${escapeHtml(displayLabel)}</div>
            <div class="cctv-cap-speed ${spCls}">${speedText}</div>
          </div>
        </div>`;
    }

    const levelLabel = { 0: "🟢 暢順", 1: "🟡 慢車", 2: "🔴 塞車/撞車" };
    const levelShort = { 0: "綠燈暢順", 1: "黃燈慢車", 2: "紅燈撞車塞車" };
    const prevLevels = lastLevelsByTrip[activeTripId] || {};
    const newLevels = {};
    const escalations = [];

    els.routesList.innerHTML = evaluated
      .map(({ route: r, badge }) => {
        const isRec = showBestTag && r.id === bestRouteId;
        const curLevel = badge.level;
        newLevels[r.id] = curLevel;

        if (!data.is_demo && !data.is_preliminary && Object.prototype.hasOwnProperty.call(prevLevels, r.id)) {
          const prevLevel = prevLevels[r.id];
          if (curLevel > prevLevel) {
            const firstInc = (badge.incidents || [])[0];
            let reason = "偵測到車流轉慢或擠塞";
            if (firstInc) reason = firstInc.text;
            else if (badge.speed_info) {
              reason = `${badge.speed_info.bottleneck_road || r.short_name} 車速跌至 ${badge.speed_info.min_kmh} km/h`;
            }
            escalations.push({
              routeId: r.id,
              routeName: r.name,
              routeShort: r.short_name,
              fromLevel: prevLevel,
              toLevel: curLevel,
              fromText: levelLabel[prevLevel],
              toText: levelLabel[curLevel],
              fromShort: levelShort[prevLevel],
              toShort: levelShort[curLevel],
              reason,
            });
          }
        }

        const speedGridHtml = buildSpeedGridHtml(r);
        const slowCams = r.slow_cameras || [];
        const hasRedSlow = slowCams.some((c) => c.cls === "bad");
        const slowRowHtml = slowCams.length
          ? `<div class="cctv-row-wrap">
               <div class="cctv-row-label alert ${hasRedSlow ? "has-red" : ""}">⚠️ 沿途慢車／塞車實時鏡頭（起點 ➔ 終點 · ${slowCams.length} 處）</div>
               <div class="cctv-strip">${slowCams.map((c) => renderCctvCardHtml(c, true)).join("")}</div>
             </div>`
          : "";
        const cams = r.cameras || [];
        const curatedRowHtml = cams.length
          ? `<div class="cctv-row-wrap">
               <div class="cctv-row-label">📷 沿途精選全景鏡頭（起點 ➔ 終點）</div>
               <div class="cctv-strip">${cams.map((c) => renderCctvCardHtml(c, false)).join("")}</div>
             </div>`
          : "";
        const cctvHtml =
          slowRowHtml || curatedRowHtml
            ? `<div class="route-cctv-block">${slowRowHtml}${curatedRowHtml}</div>`
            : "";

        const isParkingOpen = openParkingRouteIds.has(r.id);
        const isCamOpen = openCamRouteIds.has(r.id);
        const isToiletOpen = openToiletRouteIds.has(r.id);
        const camCacheKey = `${ENFORCEMENT_MATCH_VER}|${r.id}|${r.gmaps_url || ""}`;
        const knownCamCount =
          Array.isArray(r.enforcement_cams) && r.enforcement_ver === ENFORCEMENT_MATCH_VER
            ? r.enforcement_cams.length
            : enforcementCamCache.has(camCacheKey)
            ? enforcementCamCache.get(camCacheKey).length
            : null;
        const camCountSuffix = knownCamCount != null ? `(${knownCamCount})` : "";

        const quickRoleTag =
          isQuickMode() && evaluated.length > 1 && r.quick_role
            ? r.quick_role === "primary"
              ? '<span class="quick-role-tag primary">原分享</span>'
              : '<span class="quick-role-tag alt">替代路線</span>'
            : "";

        return `
          <article class="route-card ${isRec ? "recommended" : ""}">
            <div class="route-card-top">
              <div class="route-left">
                <div class="route-name-wrap">
                  <span class="route-name">${escapeHtml(r.name)}</span>
                  ${quickRoleTag}
                  ${isRec ? '<span class="rec-tag">★ 最快推薦</span>' : ""}
                </div>
                <span class="toll-chip">${escapeHtml(r.toll.label)}</span>
              </div>
              <div class="route-right">
                <div class="eta-inline">
                  <span class="eta-min">${r.duration_min}</span><span class="eta-unit">分</span>
                  <span class="delay-pill ${badge.cls}">${badge.text}</span>
                </div>
                ${speedGridHtml}
              </div>
            </div>
            <div class="route-action-bar">
              <a class="nav-link primary" href="${escapeHtml(r.nav_links.google_maps)}" ${r.nav_links.use_blank === false ? "" : 'target="_blank" rel="noopener"'}>🧭 Google Maps</a>
              <button class="nav-link detail-toggle-btn ${isParkingOpen ? "open" : ""}" type="button" data-parking-route-id="${escapeHtml(r.id)}" aria-expanded="${isParkingOpen ? "true" : "false"}">${isParkingOpen ? "🅿️ 收起 ▴" : "🅿️ 車位 ▾"}</button>
              <button class="nav-link cam-toggle-btn ${isCamOpen ? "open" : ""}" type="button" data-cam-route-id="${escapeHtml(r.id)}" aria-expanded="${isCamOpen ? "true" : "false"}">${isCamOpen ? `📸 收起 ▴` : `📸 快相${camCountSuffix} ▾`}</button>
              <button class="nav-link toilet-toggle-btn ${isToiletOpen ? "open" : ""}" type="button" data-toilet-route-id="${escapeHtml(r.id)}" aria-expanded="${isToiletOpen ? "true" : "false"}">${isToiletOpen ? "🚻 收起 ▴" : "🚻 公廁 ▾"}</button>
            </div>
            <div class="route-parking-block ${isParkingOpen ? "open" : ""}" data-parking-panel-id="${escapeHtml(r.id)}"></div>
            <div class="route-cam-block ${isCamOpen ? "open" : ""}" data-cam-panel-id="${escapeHtml(r.id)}"></div>
            <div class="route-toilet-block ${isToiletOpen ? "open" : ""}" data-toilet-panel-id="${escapeHtml(r.id)}"></div>
            ${cctvHtml}
            ${buildEvidenceHtml(r, badge)}
          </article>`;
      })
      .join("");

    els.routesList.querySelectorAll(".cctv-card img").forEach((img) => {
      img.addEventListener("error", () => {
        const step = Number(img.dataset.step || "0");
        const key = img.dataset.key || "";
        const altUrl = img.dataset.alt || "";
        if (step === 0 && altUrl) {
          img.dataset.step = "1";
          img.src = altUrl;
        } else if (step <= 1 && key) {
          img.dataset.step = "2";
          img.src = `https://tdcctv.data.one.gov.hk/${encodeURIComponent(key)}.JPG`;
        } else {
          img.dataset.step = "3";
          img.src = placeholderSvgDataUri(key, "暫無訊號", "#64748b");
        }
      });
    });

    els.routesList.querySelectorAll(".cctv-card").forEach((card) => {
      card.addEventListener("click", () => {
        els.cctvModalTitle.textContent = card.dataset.label || "CCTV 快拍";
        const imgEl = card.querySelector("img");
        els.cctvModalImg.referrerPolicy = "no-referrer";
        els.cctvModalImg.src = (imgEl && imgEl.src) || card.dataset.img;
        els.cctvModal.classList.add("open");
      });
    });

    const routeById = new Map(evaluated.map(({ route: r }) => [r.id, r]));
    els.routesList.querySelectorAll("[data-parking-route-id]").forEach((btn) => {
      const rid = btn.dataset.parkingRouteId;
      const routeObj = routeById.get(rid);
      const panelEl = els.routesList.querySelector(`[data-parking-panel-id="${CSS.escape ? CSS.escape(rid) : rid}"]`);
      if (openParkingRouteIds.has(rid) && routeObj && panelEl) {
        renderParkingSection(routeObj, panelEl, false);
      }
      btn.addEventListener("click", () => {
        if (!routeObj || !panelEl) return;
        const nowOpen = !openParkingRouteIds.has(rid);
        if (nowOpen) openParkingRouteIds.add(rid);
        else openParkingRouteIds.delete(rid);
        btn.classList.toggle("open", nowOpen);
        btn.setAttribute("aria-expanded", nowOpen ? "true" : "false");
        btn.textContent = nowOpen ? "🅿️ 收起 ▴" : "🅿️ 車位 ▾";
        panelEl.classList.toggle("open", nowOpen);
        if (nowOpen) {
          renderParkingSection(routeObj, panelEl, false);
        }
      });
    });

    els.routesList.querySelectorAll("[data-cam-route-id]").forEach((btn) => {
      const rid = btn.dataset.camRouteId;
      const routeObj = routeById.get(rid);
      const panelEl = els.routesList.querySelector(`[data-cam-panel-id="${CSS.escape ? CSS.escape(rid) : rid}"]`);
      if (openCamRouteIds.has(rid) && routeObj && panelEl) {
        renderCamSection(routeObj, panelEl, btn);
      }
      btn.addEventListener("click", () => {
        if (!routeObj || !panelEl) return;
        const nowOpen = !openCamRouteIds.has(rid);
        if (nowOpen) openCamRouteIds.add(rid);
        else openCamRouteIds.delete(rid);
        btn.classList.toggle("open", nowOpen);
        btn.setAttribute("aria-expanded", nowOpen ? "true" : "false");
        const ck = `${ENFORCEMENT_MATCH_VER}|${rid}|${routeObj.gmaps_url || ""}`;
        const cnt =
          Array.isArray(routeObj.enforcement_cams) && routeObj.enforcement_ver === ENFORCEMENT_MATCH_VER
            ? routeObj.enforcement_cams.length
            : enforcementCamCache.has(ck)
            ? enforcementCamCache.get(ck).length
            : null;
        const sfx = cnt != null ? `(${cnt})` : "";
        btn.textContent = nowOpen ? "📸 收起 ▴" : `📸 快相${sfx} ▾`;
        panelEl.classList.toggle("open", nowOpen);
        if (nowOpen) {
          renderCamSection(routeObj, panelEl, btn);
        }
      });
    });

    els.routesList.querySelectorAll("[data-toilet-route-id]").forEach((btn) => {
      const rid = btn.dataset.toiletRouteId;
      const routeObj = routeById.get(rid);
      const panelEl = els.routesList.querySelector(`[data-toilet-panel-id="${CSS.escape ? CSS.escape(rid) : rid}"]`);
      if (openToiletRouteIds.has(rid) && routeObj && panelEl) {
        renderToiletSection(routeObj, panelEl, btn);
      }
      btn.addEventListener("click", () => {
        if (!routeObj || !panelEl) return;
        const nowOpen = !openToiletRouteIds.has(rid);
        if (nowOpen) openToiletRouteIds.add(rid);
        else openToiletRouteIds.delete(rid);
        btn.classList.toggle("open", nowOpen);
        btn.setAttribute("aria-expanded", nowOpen ? "true" : "false");
        btn.textContent = nowOpen ? "🚻 收起 ▴" : "🚻 公廁 ▾";
        panelEl.classList.toggle("open", nowOpen);
        if (nowOpen) {
          renderToiletSection(routeObj, panelEl, btn);
        }
      });
    });

    els.footerMeta.textContent = data.sync_display
      ? `${APP_VERSION} · 全港運輸署／TG 同步 ${data.sync_display} · CCTV 每 2 分鐘更新`
      : `${APP_VERSION} · 全港運輸署實時 CCTV 每 2 分鐘更新 · 撳圖放大`;

    latestEvaluated = evaluated;
    if (!data.is_demo && !data.is_preliminary) {
      lastLevelsByTrip[activeTripId] = newLevels;
      if (escalations.length > 0) {
        showEscalationPopup(escalations, evaluated);
      }
    }
  }

  function setLoading(loading) {
    els.topRefreshBtn.classList.toggle("loading", loading);
    els.topRefreshBtn.textContent = loading ? "⏳ 更新中" : "🔄 更新";
  }

  let checkSeq = 0;
  let pendingRecheck = false;

  function renderActiveTripImmediate() {
    if (currentDemo) return;
    const hktNow = getHktNow();
    const trip = getActiveTrip();
    const feed = lastLiveFeedCache || { ok: false, incidents: [], route_speeds: {}, camera_speeds: {}, all_speeds: {}, updated_at_display: "" };
    const routes = buildRoutesForTrip(trip, feed, hktNow);
    renderResult({
      is_demo: false,
      is_preliminary: !feed.ok,
      checked_at_display: formatHm(hktNow),
      sync_display: feed.updated_at_display,
      routes,
      incidents: feed.incidents,
    });
  }

  async function runCheck(force = false) {
    // Always immediately render the currently selected trip's own routes (never show another trip's routes while loading!)
    if (force && !currentDemo) {
      renderActiveTripImmediate();
    }
    if (isChecking) {
      if (force) pendingRecheck = true;
      return;
    }
    const mySeq = ++checkSeq;
    const requestedTripId = activeTripId;
    isChecking = true;
    pendingRecheck = false;
    monitorCountdown = AUTO_REFRESH_SECONDS;
    setLoading(true);
    try {
      const hktNow = getHktNow();
      if (currentDemo) {
        renderResult(buildDemoData(currentDemo, hktNow));
        return;
      }
      const liveFeed = await fetchLiveFeed();
      if (mySeq !== checkSeq) return;
      // Always read the LATEST activeTripId AFTER awaiting network (prevents stale Trip A overwriting Trip B!)
      const trip = getActiveTrip();
      const routes = buildRoutesForTrip(trip, liveFeed, hktNow);
      renderResult({
        is_demo: false,
        is_preliminary: !liveFeed.ok || !!liveFeed.stale,
        is_offline: !liveFeed.ok || !!liveFeed.stale,
        checked_at_display: formatHm(hktNow),
        sync_display: liveFeed.updated_at_display,
        sync_iso: liveFeed.updated_at || "",
        routes,
        incidents: liveFeed.incidents,
      });
    } catch (err) {
      if (mySeq === checkSeq) {
        els.lastCheckedText.textContent = "⚠️ 連線失敗 · 請按更新";
        els.routesList.innerHTML = `<article class="route-card"><div class="route-name">⚠️ 暫時未能載入路況</div><p style="font-size:12px;color:#94a3b8;margin:6px 0 0;">請檢查網絡後按右上角「🔄 更新」（${escapeHtml(String(err))}）</p></article>`;
      }
    } finally {
      isChecking = false;
      setLoading(false);
      if (pendingRecheck || activeTripId !== requestedTripId) {
        pendingRecheck = false;
        runCheck(false);
      }
    }
  }

  function startAutoMonitor() {
    if (monitorTimerId) clearInterval(monitorTimerId);
    monitorCountdown = AUTO_REFRESH_SECONDS;
    if (!prefs.autoMonitor) return;
    monitorTimerId = setInterval(() => {
      if (document.hidden || currentDemo || isChecking) return;
      monitorCountdown -= 1;
      const span = document.getElementById("countdownSpan");
      if (span) span.textContent = `${Math.max(0, monitorCountdown)}s`;
      if (monitorCountdown <= 0) runCheck();
    }, 1000);
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && prefs.autoMonitor && !currentDemo) runCheck();
  });

  // --- Trip Add / Edit Modal ---
  function renderManageRoutesList(trip) {
    const list = trip.routes || [];
    els.tripRoutesManageLabel.textContent = `此行程嘅候選路線（${list.length}/${MAX_ROUTES_PER_TRIP} 條）`;
    if (list.length === 0) {
      els.tripRoutesManageList.innerHTML = `<div style="font-size:12px;color:#64748b;padding:6px 2px;">暫時未有路線，儲存後可按「➕ 路線」貼入 Google Maps 連結。</div>`;
      return;
    }
    els.tripRoutesManageList.innerHTML = list
      .map((r, idx) => {
        const info = !r.is_custom && BUILTIN_ROUTES[r.id] ? BUILTIN_ROUTES[r.id] : r;
        const detCnt = r.is_custom ? (r.ordered_detectors || []).length : "官方精校";
        const camCnt = r.is_custom ? (r.curated_cameras || []).length : (info.cameras || []).length;
        return `
          <div class="route-manage-item">
            <div class="route-manage-meta">
              <div class="route-manage-title">${escapeHtml(info.name || "路線")}</div>
              <div class="route-manage-sub">${r.is_custom ? `約 ${info.baseline_minutes} 分 · ${detCnt} 探測器 · ${camCnt} 支 CCTV` : `預設路線 · 約 ${info.baseline_minutes} 分 · ${camCnt} 支 CCTV`}</div>
            </div>
            <button class="mini-action-btn danger" data-del-route-idx="${idx}" type="button">刪除</button>
          </div>`;
      })
      .join("");

    els.tripRoutesManageList.querySelectorAll("[data-del-route-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.delRouteIdx);
        const target = trip.routes[idx];
        const info = target && !target.is_custom && BUILTIN_ROUTES[target.id] ? BUILTIN_ROUTES[target.id] : target;
        const rname = info?.name || "此路線";
        if (!confirm(`確定刪除路線「${rname}」？`)) return;
        trip.routes.splice(idx, 1);
        saveTrips();
        renderTripTabs();
        renderManageRoutesList(trip);
        runCheck(true);
        showToast(`已刪除路線：${rname}`);
      });
    });
  }

  function openTripModal(tripId) {
    editingTripId = tripId;
    if (tripId) {
      const trip = trips.find((t) => t.id === tripId);
      if (!trip) return;
      els.tripModalTitle.textContent = "✏️ 編輯行程與路線";
      els.tripOriginInput.value = trip.originName;
      els.tripDestInput.value = trip.destName;
      els.tripRoutesManageWrap.style.display = "block";
      renderManageRoutesList(trip);
      els.deleteTripBtn.style.display = trips.length > 1 ? "inline-block" : "none";
      if (els.manualImportWrap) els.manualImportWrap.style.display = "none";
    } else {
      if (trips.length >= MAX_TRIPS) {
        showToast(`最多可建立 ${MAX_TRIPS} 個行程，請先刪除舊行程`);
        return;
      }
      els.tripModalTitle.textContent = `➕ 新增行程（${trips.length + 1}/${MAX_TRIPS}）`;
      els.tripOriginInput.value = "";
      els.tripDestInput.value = "";
      els.tripRoutesManageWrap.style.display = "none";
      els.deleteTripBtn.style.display = "none";
      if (els.manualImportWrap) {
        els.manualImportWrap.style.display = "block";
        els.manualImportInput.value = "";
      }
    }
    els.tripModal.classList.add("open");
  }

  els.saveTripBtn.addEventListener("click", () => {
    const orig = els.tripOriginInput.value.trim();
    const dest = els.tripDestInput.value.trim();
    if (!orig || !dest) {
      showToast("請輸入起點同終點名稱");
      return;
    }
    if (editingTripId) {
      const trip = trips.find((t) => t.id === editingTripId);
      if (trip) {
        trip.originName = orig;
        trip.destName = dest;
      }
      saveTrips();
      renderTripTabs();
      els.tripModal.classList.remove("open");
      showToast("已更新行程名稱");
    } else {
      const newTrip = {
        id: `trip_${Date.now().toString(36)}`,
        originName: orig,
        destName: dest,
        routes: [],
      };
      trips.push(newTrip);
      activeTripId = newTrip.id;
      currentDemo = "";
      saveTrips();
      renderTripTabs();
      els.tripModal.classList.remove("open");
      runCheck();
      // Immediately open Add Route modal so user can paste their first Google Maps route
      setTimeout(() => openAddRouteModal(), 180);
    }
  });

  els.deleteTripBtn.addEventListener("click", () => {
    if (trips.length <= 1) return;
    if (!confirm("確定刪除此行程及入面所有路線？")) return;
    trips = trips.filter((t) => t.id !== editingTripId);
    activeTripId = trips[0].id;
    saveTrips();
    renderTripTabs();
    els.tripModal.classList.remove("open");
    runCheck(true);
    showToast("已刪除行程");
  });

  els.openEditTripBtn.addEventListener("click", () => openTripModal(activeTripId));
  els.closeTripModalBtn.addEventListener("click", () => els.tripModal.classList.remove("open"));
  els.tripModal.addEventListener("click", (e) => e.target === els.tripModal && els.tripModal.classList.remove("open"));

  // --- Add Route Modal (Google Maps URL Auto-Analyzer) ---
  function setAddRouteStatus(msg, cls) {
    if (!msg) {
      els.addRouteStatus.className = "form-status-box";
      els.addRouteStatus.textContent = "";
      return;
    }
    els.addRouteStatus.className = `form-status-box show ${cls || ""}`;
    els.addRouteStatus.textContent = msg;
  }

  let pendingCompiledRoute = null;
  let addRouteSeq = 0;

  function openAddRouteModal() {
    addRouteSeq++;
    const trip = getActiveTrip();
    if ((trip.routes || []).length >= MAX_ROUTES_PER_TRIP) {
      showToast(`每個行程最多可加 ${MAX_ROUTES_PER_TRIP} 條路線，請先喺 ✏️ 刪除舊路線`);
      return;
    }
    pendingCompiledRoute = null;
    els.addRouteModalTitle.textContent = `➕ 加入路線到「${trip.originName} ➔ ${trip.destName}」`;
    els.routeNameInput.value = "";
    els.routeUrlInput.value = "";
    setAddRouteStatus("", "");
    els.shortLinkHelper.classList.remove("show");
    els.routePreviewBox.className = "form-status-box";
    els.routePreviewBox.innerHTML = "";
    els.confirmAddRouteBtn.style.display = "none";
    els.analyzeAndAddRouteBtn.disabled = false;
    els.analyzeAndAddRouteBtn.textContent = "🔍 分析此路線";
    els.addRouteModal.classList.add("open");
  }

  els.openAddRouteBtn.addEventListener("click", openAddRouteModal);
  els.closeAddRouteBtn.addEventListener("click", () => els.addRouteModal.classList.remove("open"));
  els.addRouteModal.addEventListener("click", (e) => e.target === els.addRouteModal && els.addRouteModal.classList.remove("open"));

  async function runRouteAnalysis(overrideAvoidTolls = null) {
    const trip = getActiveTrip();
    if ((trip.routes || []).length >= MAX_ROUTES_PER_TRIP) {
      setAddRouteStatus(`已達上限 ${MAX_ROUTES_PER_TRIP} 條路線。`, "err");
      return;
    }
    const rawUrl = els.routeUrlInput.value.trim();
    const customName = els.routeNameInput.value.trim();
    if (!rawUrl) {
      setAddRouteStatus("請先貼上 Google Maps 分享路徑連結。", "err");
      return;
    }

    pendingCompiledRoute = null;
    const myAddSeq = ++addRouteSeq;
    const analysisTripId = trip.id;
    els.confirmAddRouteBtn.style.display = "none";
    els.routePreviewBox.className = "form-status-box";
    els.routePreviewBox.innerHTML = "";
    els.shortLinkHelper.classList.remove("show");
    els.analyzeAndAddRouteBtn.disabled = true;
    els.analyzeAndAddRouteBtn.textContent = "⏳ 分析中...";

    try {
      const parsed = await Engine.expandAndParseMapsUrl(rawUrl, (st) => setAddRouteStatus(st, ""));
      const catalog = await ensureHkCatalog();
      const autoNeedsToll = Engine.inferStopsRequireTolls
        ? Engine.inferStopsRequireTolls(catalog, parsed.stops, customName)
        : false;
      const effectiveTraceAvoidTolls =
        typeof overrideAvoidTolls === "boolean" ? overrideAvoidTolls : autoNeedsToll ? false : parsed.avoidTolls;
      const traced = await Engine.traceDrivingRoute(parsed.stops, effectiveTraceAvoidTolls, (st) => setAddRouteStatus(st, ""));
      setAddRouteStatus("正在以高精準同向規則配對全港車速探測器及沿途高清 CCTV...", "");
      const compiled = Engine.compileCustomRoute(catalog, traced, {
        cleanUrl: parsed.cleanUrl,
        avoidTolls: effectiveTraceAvoidTolls,
        customName,
      });
      try {
        const allEnf = await Engine.fetchEnforcementCameras();
        compiled.enforcement_cams = Engine.matchEnforcementCameras(traced.polyline, allEnf);
        compiled.enforcement_ver = ENFORCEMENT_MATCH_VER;
      } catch {}

      // Modal was closed / reopened (or trip changed) while analysing -> discard this stale result
      if (myAddSeq !== addRouteSeq || getActiveTrip().id !== analysisTripId || !els.addRouteModal.classList.contains("open")) return;
      pendingCompiledRoute = compiled;
      const pv = compiled._preview || {};
      const segTags = (compiled.segments_def || []).map((s) => s.label).join(" · ") || "（無主要幹道探測器）";
      const tollInfo = Engine.calcTunnelsToll(compiled.tunnels, getHktNow(), prefs.vehicleType || "private_car").label;
      const flipLabel = pv.avoidTolls ? "💰 其實要行收費隧道？撳呢度自動切換" : "🆓 其實想行免費路（避開收費）？撳呢度自動切換";
      setAddRouteStatus("", "");
      els.routePreviewBox.className = `form-status-box show ${pv.loopWarning ? "err" : "ok"}`;
      els.routePreviewBox.innerHTML = `
        <div style="font-weight:800;margin-bottom:4px;">📋 分析預覽：${escapeHtml(compiled.name)}</div>
        <div><strong>4 段監測：</strong>${escapeHtml(segTags)}</div>
        <div><strong>距離／基準車程：</strong>${compiled.distance_km} km · 約 ${compiled.baseline_minutes} 分鐘 · ${escapeHtml(tollInfo)}</div>
        <div><strong>已配對：</strong>${compiled.ordered_detectors.length} 部同向車速探測器 · ${compiled.curated_cameras.length} 支沿途精選 CCTV${pv.avoidTolls ? "（自動設為避開收費）" : "（自動設為允許收費）"}</div>
        <button class="chip" id="flipRouteTollBtn" type="button" style="margin-top:8px;width:100%;font-size:12px;border-color:rgba(56,189,248,0.45);color:#bae6fd;">${flipLabel}</button>
        ${pv.loopWarning ? `<div style="margin-top:6px;color:#fde68a;font-weight:700;">${escapeHtml(pv.loopWarning)}</div>` : ""}
      `;
      const flipBtn = document.getElementById("flipRouteTollBtn");
      if (flipBtn) {
        flipBtn.addEventListener("click", () => runRouteAnalysis(!pv.avoidTolls));
      }
      els.confirmAddRouteBtn.style.display = "block";
      els.analyzeAndAddRouteBtn.textContent = "🔄 重新分析";
    } catch (err) {
      setAddRouteStatus(err.message || "解析失敗，請確認連結是否完整。", "err");
      if (err && err.code === "SHORT_LINK_NEEDS_EXPAND" && err.shortUrl) {
        els.openShortLinkBtn.href = err.shortUrl;
        els.shortLinkHelper.classList.add("show");
      }
      els.analyzeAndAddRouteBtn.textContent = "🔍 分析此路線";
    } finally {
      els.analyzeAndAddRouteBtn.disabled = false;
    }
  }

  els.analyzeAndAddRouteBtn.addEventListener("click", () => runRouteAnalysis(null));

  // --- Instant Paste-Link-Only Quick Check Analyzer (Far-Left Tab) ---
  function setQuickStatus(msg, cls) {
    if (!els.quickStatusBox) return;
    if (!msg) {
      els.quickStatusBox.className = "form-status-box";
      els.quickStatusBox.textContent = "";
      return;
    }
    els.quickStatusBox.className = `form-status-box show ${cls || ""}`;
    els.quickStatusBox.textContent = msg;
  }

  let quickAnalyzing = false;
  let quickRunSeq = 0;
  let lastQuickShareMeta = null;

  async function runQuickLinkCheck(overrideAvoidTolls = null, shareMeta = null) {
    if (quickAnalyzing) return;
    if (shareMeta) lastQuickShareMeta = shareMeta;
    const rawUrl = (els.quickUrlInput && els.quickUrlInput.value.trim()) || quickState.sourceUrl || "";
    if (!rawUrl) {
      setQuickStatus("請喺 Google Maps 按「分享 ➔ 今日行邊」，或手動貼上分享連結。", "err");
      return;
    }
    const myQuickRun = ++quickRunSeq;

    quickAnalyzing = true;
    quickInputExpanded = true;
    syncQuickPanelUI();
    if (els.quickShortLinkHelper) els.quickShortLinkHelper.classList.remove("show");
    if (els.quickAnalyzeBtn) {
      els.quickAnalyzeBtn.disabled = true;
      els.quickAnalyzeBtn.textContent = "⏳ 正在分析路線及搜尋替代路線...";
    }
    setQuickStatus("正在解析 Google Maps 連結...", "");

    try {
      const parsed = await Engine.expandAndParseMapsUrl(rawUrl, (st) => setQuickStatus(st, ""), lastQuickShareMeta || {});
      const catalog = await ensureHkCatalog();
      const autoNeedsToll = Engine.inferStopsRequireTolls
        ? Engine.inferStopsRequireTolls(catalog, parsed.stops, "")
        : false;
      const effectiveAvoidTolls =
        typeof overrideAvoidTolls === "boolean" ? overrideAvoidTolls : autoNeedsToll ? false : parsed.avoidTolls;

      const firstStop = parsed.stops[0];
      const lastStop = parsed.stops[parsed.stops.length - 1];

      // Trace primary route + search toll & toll-free alternative routes + fetch enforcement cameras in parallel!
      setQuickStatus("正在追蹤原路線並同時搜尋收費／免收費替代路線...", "");
      const [traced, altCandidates, allEnf] = await Promise.all([
        Engine.traceDrivingRoute(parsed.stops, effectiveAvoidTolls, (st) => setQuickStatus(st, "")),
        Engine.traceAlternativeRoutes ? Engine.traceAlternativeRoutes(firstStop, lastStop) : Promise.resolve([]),
        Engine.fetchEnforcementCameras().catch(() => null),
      ]);

      setQuickStatus("正在配對各路線同向實時車速、快相及高清 CCTV...", "");
      let quickTitle = "";
      if (Engine.resolveStopDisplayName && firstStop && lastStop) {
        const [origLabel, destLabel] = await Promise.all([
          Engine.resolveStopDisplayName(firstStop, catalog, "出發點"),
          Engine.resolveStopDisplayName(lastStop, catalog, "目的地"),
        ]);
        if (origLabel && destLabel) quickTitle = `${origLabel} ➔ ${destLabel}`;
      }

      const primaryCompiled = Engine.compileCustomRoute(catalog, traced, {
        cleanUrl: parsed.cleanUrl,
        avoidTolls: effectiveAvoidTolls,
        customName: "",
      });
      primaryCompiled.id = `qpri_${Date.now().toString(36)}`;
      primaryCompiled.quick_role = "primary";
      if (allEnf) {
        primaryCompiled.enforcement_cams = Engine.matchEnforcementCameras(traced.polyline, allEnf);
        primaryCompiled.enforcement_ver = ENFORCEMENT_MATCH_VER;
      }
      delete primaryCompiled._preview;
      tracedPolyCache.set(`${primaryCompiled.id}|${primaryCompiled.gmaps_url || ""}`, traced.polyline);

      // Deduplicate & quality-filter discovered alternative routes (toll + toll-free)
      const keptRoutes = [primaryCompiled];
      const keptPolys = [traced.polyline];
      const primaryDetSet = new Set((primaryCompiled.ordered_detectors || []).map((d) => d[0]));

      const sameDetectorCorridor = (candRoute, existingRoute) => {
        const tA = [...(candRoute.tunnels || [])].sort().join(",");
        const tB = [...(existingRoute.tunnels || [])].sort().join(",");
        if (tA !== tB) return false;
        const dA = (candRoute.ordered_detectors || []).map((d) => d[0]);
        const dB = new Set((existingRoute.ordered_detectors || []).map((d) => d[0]));
        if (dA.length === 0 || dB.size === 0) return candRoute.name === existingRoute.name;
        const hit = dA.filter((id) => dB.has(id)).length;
        return hit / Math.min(dA.length, dB.size) >= 0.75;
      };

      const maxBaseMin = (traced.baseline_minutes || 25) + 22;
      const maxDistKm = Math.max((traced.distance_km || 10) * 1.45, (traced.distance_km || 10) + 10);
      const maxFreeBaseMin = (traced.baseline_minutes || 25) + 35;
      const maxFreeDistKm = Math.max((traced.distance_km || 10) * 1.75, (traced.distance_km || 10) + 16);

      // Prioritize true $0 toll-free candidates FIRST when primary route uses toll tunnels,
      // guaranteeing at least one $0 completely free option whenever one exists!
      const primaryHasToll = (primaryCompiled.tunnels || []).length > 0;
      const orderedAlts = [...(altCandidates || [])].sort((a, b) => {
        if (!primaryHasToll) return (a.baseline_minutes || 99) - (b.baseline_minutes || 99);
        const aFree = a && a.avoidTolls ? 0 : 1;
        const bFree = b && b.avoidTolls ? 0 : 1;
        if (aFree !== bFree) return aFree - bFree;
        return (a.baseline_minutes || 99) - (b.baseline_minutes || 99);
      });

      for (let i = 0; i < orderedAlts.length && keptRoutes.length < 4; i++) {
        const cand = orderedAlts[i];
        if (!cand || !Array.isArray(cand.polyline) || cand.polyline.length < 2) continue;
        // A "toll-free" query across Victoria Harbour still has to use a toll harbour tunnel -> only treat as FREE
        // when the traced geometry really contains ZERO toll tunnels (stops 73-min hiking-trail "free" detours slipping in!)
        const geoTunnels = Engine.detectTunnelsFromPolyline ? Engine.detectTunnelsFromPolyline(cand.polyline).map((t) => t.id) : [];
        const isFreeCand = geoTunnels.length === 0;
        const priMin = traced.baseline_minutes || 25;
        const limMin = isFreeCand ? maxFreeBaseMin : Math.min(maxBaseMin, Math.round(priMin * 1.6) + 4);
        const limKm = isFreeCand ? maxFreeDistKm : maxDistKm;
        if (cand.baseline_minutes > limMin || cand.distance_km > limKm) continue;
        if (keptPolys.some((kp) => Engine.calcPolylineOverlapRatio(cand.polyline, kp) >= 0.72)) continue;
        // A slower free detour is pointless once a much faster free route is already listed
        if (isFreeCand && keptRoutes.some((kr) => (kr.tunnels || []).length === 0 && (kr.baseline_minutes || 99) <= cand.baseline_minutes - 8)) continue;

        const prelimTunnels = Engine.detectTunnelsFromText ? Engine.detectTunnelsFromText((cand.stepRoads || []).join(" "), "") : [];
        const candAvoidTolls = geoTunnels.length === 0 && prelimTunnels.length === 0;
        const altNavUrl = Engine.buildAlternativeGmapsUrl
          ? Engine.buildAlternativeGmapsUrl(firstStop, lastStop, cand.polyline, candAvoidTolls, !!parsed.isSinglePlace)
          : parsed.cleanUrl;

        const altCompiled = Engine.compileCustomRoute(catalog, cand, {
          cleanUrl: altNavUrl,
          avoidTolls: candAvoidTolls,
          customName: "",
        });
        altCompiled.id = `qalt_${i}_${Date.now().toString(36)}`;
        altCompiled.quick_role = "alt";
        delete altCompiled._preview;

        // Re-check final tunnel/detector corridor uniqueness against all kept routes
        // Also drop nonsensical 3-tunnel detour loops that are slower than primary!
        if ((altCompiled.tunnels || []).length >= 3 && cand.baseline_minutes > (traced.baseline_minutes || 20) + 3) continue;
        if (keptRoutes.some((kr) => sameDetectorCorridor(altCompiled, kr))) continue;
        // Dominated route: slower than the shared route AND costs more tunnel toll -> pointless choice, drop it
        {
          const nowT = getHktNow();
          const vt = prefs.vehicleType || "private_car";
          const altToll = Engine.calcTunnelsToll(altCompiled.tunnels, nowT, vt).total_hkd;
          const priToll = Engine.calcTunnelsToll(primaryCompiled.tunnels, nowT, vt).total_hkd;
          if ((altCompiled.tunnels || []).length > 0 && altToll > priToll && cand.baseline_minutes >= (traced.baseline_minutes || 20) + 3) continue;
        }
        // Near-duplicate: same tunnel set + similar length + substantial overlap with an already-kept route
        {
          const tKey = [...(altCompiled.tunnels || [])].sort().join(",");
          const dupIdx = keptRoutes.findIndex(
            (kr, j) =>
              [...(kr.tunnels || [])].sort().join(",") === tKey &&
              Math.abs((kr.distance_km || 0) - (altCompiled.distance_km || 0)) <= Math.max(1.5, (kr.distance_km || 0) * 0.08) &&
              Engine.calcPolylineOverlapRatio(cand.polyline, keptPolys[j]) >= 0.5
          );
          if (dupIdx >= 0) continue;
        }
        if (allEnf) {
          altCompiled.enforcement_cams = Engine.matchEnforcementCameras(cand.polyline, allEnf);
          altCompiled.enforcement_ver = ENFORCEMENT_MATCH_VER;
        }
        keptRoutes.push(altCompiled);
        keptPolys.push(cand.polyline);
      }

      // Finalize surgical Google Maps guidance URLs for every alternative route
      // (places waypoints on open-air tunnel portals & distinct highway detectors, never side streets!)
      if (Engine.buildAlternativeGmapsUrl && keptRoutes.length > 1) {
        const detCoordById = new Map();
        for (const d of (catalog && catalog.detectors) || []) {
          detCoordById.set(d[0], [d[3], d[4]]);
        }
        for (let idxR = 1; idxR < keptRoutes.length; idxR++) {
          const r = keptRoutes[idxR];
          const rPoly = keptPolys[idxR];
          const otherPolys = keptPolys.filter((_p, j) => j !== idxR);
          const myTunnelKey = [...(r.tunnels || [])].sort().join(",");
          const sharesTunnelsWithOther = keptRoutes.some(
            (other, j) => j !== idxR && [...(other.tunnels || [])].sort().join(",") === myTunnelKey
          );
          r.gmaps_url = Engine.buildAlternativeGmapsUrl(
            firstStop,
            lastStop,
            rPoly,
            (r.tunnels || []).length === 0,
            !!parsed.isSinglePlace,
            {
              tunnels: r.tunnels || [],
              orderedDetectors: r.ordered_detectors || [],
              otherPolys,
              detCoordById,
              sharesTunnelsWithOther,
            }
          );
          tracedPolyCache.set(`${r.id}|${r.gmaps_url || ""}`, rPoly);
        }
      }

      if (keptRoutes.length === 1) {
        // Keep the real road-corridor name on the card (the place-to-place title is already shown in the Quick bar);
        // only fall back to the place title when no road names could be found at all.
        if (quickTitle && /^路線（/.test(primaryCompiled.name || "") && !/出發點|目的地/.test(quickTitle)) {
          primaryCompiled.name = quickTitle;
          primaryCompiled.short_name = quickTitle.slice(0, 14);
        }
      } else {
        // Disambiguate identical auto-generated corridor names using actual tunnel names (clearer than generic （收費）)
        const TUNNEL_SHORT = {
          tailam: "大欖", shingmun: "城隧", lionrock: "獅隧", tatescairn: "大老山",
          tsingsha: "青沙", aberdeen: "香隧", cht: "紅隧", ehc: "東隧", whc: "西隧",
        };
        const nameCounts = new Map();
        for (const r of keptRoutes) {
          const baseName = r.name || "香港路線";
          nameCounts.set(baseName, (nameCounts.get(baseName) || 0) + 1);
        }
        const usedFinal = new Set();
        for (const r of keptRoutes) {
          const baseName = r.name || "香港路線";
          if ((nameCounts.get(baseName) || 0) > 1) {
            const tList = (r.tunnels || []).map((id) => TUNNEL_SHORT[id] || id);
            const tag = tList.length === 0 ? "（免隧道費）" : `（經${tList.join("+")}）`;
            let cand = baseName.includes(tag) ? baseName : `${baseName}${tag}`;
            let n = 2;
            while (usedFinal.has(cand)) {
              cand = `${baseName}${tag} #${n++}`;
            }
            r.name = cand;
            usedFinal.add(cand);
          } else {
            usedFinal.add(baseName);
          }
        }
      }

      delete lastLevelsByTrip[QUICK_TAB_ID];
      if (myQuickRun !== quickRunSeq) return; // cleared / superseded while analysing -> discard stale result
      quickState = {
        ver: QUICK_ROUTE_VER,
        title: quickTitle || primaryCompiled.name,
        sourceUrl: rawUrl,
        routes: keptRoutes,
      };
      saveQuickState();
      setQuickStatus("", "");
      quickAnalyzing = false;
      quickInputExpanded = false;
      const userLeftQuickTab = activeTripId !== QUICK_TAB_ID;
      if (userLeftQuickTab) {
        // User switched to another trip while analysing: never yank them back mid-drive
        renderTripTabs();
        showToast(`⚡ 快速查詢已完成（${keptRoutes.length} 條路線），撒「⚡ 快速查詢」即可睇`);
        return;
      }
      currentDemo = "";
      renderTripTabs();
      await runCheck(true);
      if (keptRoutes.length > 1) {
        showToast(`⚡ 已載入原路線＋${keptRoutes.length - 1} 條替代路線！`);
      } else {
        showToast(`⚡ 已載入：${primaryCompiled.name}`);
      }
    } catch (err) {
      quickInputExpanded = true;
      setQuickStatus(err.message || "解析失敗，請確認貼上嘅係完整 Google Maps 分享連結。", "err");
      if (err && err.code === "SHORT_LINK_NEEDS_EXPAND" && err.shortUrl && els.quickShortLinkHelper) {
        els.quickOpenShortLinkBtn.href = err.shortUrl;
        els.quickShortLinkHelper.classList.add("show");
      }
    } finally {
      quickAnalyzing = false;
      syncQuickPanelUI();
      if (els.quickAnalyzeBtn) {
        els.quickAnalyzeBtn.disabled = false;
        els.quickAnalyzeBtn.textContent = "🔍 即睇路況及 CCTV";
      }
    }
  }

  if (els.quickAnalyzeBtn) {
    els.quickAnalyzeBtn.addEventListener("click", () => runQuickLinkCheck(null));
  }

  if (els.quickUrlInput) {
    els.quickUrlInput.addEventListener("paste", () => {
      setTimeout(() => {
        const val = els.quickUrlInput.value.trim();
        if (/https?:\/\/\S*(google\.com\/maps|maps\.app\.goo\.gl|goo\.gl\/maps)/i.test(val)) {
          runQuickLinkCheck(null);
        }
      }, 60);
    });
    els.quickUrlInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        runQuickLinkCheck(null);
      }
    });
  }

  if (els.quickPasteBtn) {
    els.quickPasteBtn.addEventListener("click", async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.readText) {
          const txt = (await navigator.clipboard.readText()).trim();
          if (txt) {
            els.quickUrlInput.value = txt;
            runQuickLinkCheck(null);
            return;
          }
          showToast("剪貼簿目前係空嘅，請先喺 Google Maps 複製分享連結");
          return;
        }
      } catch {}
      els.quickUrlInput.focus();
      showToast("請長按左邊輸入框貼上 Google Maps 連結");
    });
  }

  function clearQuickCheck() {
    quickRunSeq++;
    quickState = { ver: QUICK_ROUTE_VER, title: "", sourceUrl: "", routes: [] };
    lastQuickShareMeta = null;
    quickInputExpanded = true;
    saveQuickState();
    if (els.quickUrlInput) els.quickUrlInput.value = "";
    setQuickStatus("", "");
    if (els.quickShortLinkHelper) els.quickShortLinkHelper.classList.remove("show");
    syncQuickPanelUI();
    runCheck(true);
    if (els.quickUrlInput) els.quickUrlInput.focus();
  }

  function expandQuickInput() {
    quickInputExpanded = true;
    syncQuickPanelUI();
    if (els.quickUrlInput) {
      els.quickUrlInput.select();
      els.quickUrlInput.focus();
    }
  }

  if (els.quickClearBtn) els.quickClearBtn.addEventListener("click", clearQuickCheck);
  if (els.quickCollapsedClearBtn) els.quickCollapsedClearBtn.addEventListener("click", clearQuickCheck);
  if (els.quickExpandBtn) els.quickExpandBtn.addEventListener("click", expandQuickInput);
  if (els.quickCollapsedInfo) els.quickCollapsedInfo.addEventListener("click", expandQuickInput);
  if (els.quickCollapseBtn) {
    els.quickCollapseBtn.addEventListener("click", () => {
      quickInputExpanded = false;
      syncQuickPanelUI();
    });
  }

  els.confirmAddRouteBtn.addEventListener("click", () => {
    if (!pendingCompiledRoute) return;
    const trip = getActiveTrip();
    const toSave = { ...pendingCompiledRoute };
    delete toSave._preview;
    const editedName = els.routeNameInput.value.trim();
    if (editedName) {
      toSave.name = editedName;
      toSave.short_name = editedName.slice(0, 10);
    }
    trip.routes.push(toSave);
    saveTrips();
    renderTripTabs();
    pendingCompiledRoute = null;
    els.addRouteModal.classList.remove("open");
    runCheck(true);
    showToast(`已加入路線：${toSave.name}`);
  });

  // --- 1-Tap Trip Share & Reliable In-App Import Modal (v2 compact links!) ---
  let pendingImportTrip = null;

  function openImportModalWithDecoded(decoded) {
    if (!decoded) {
      showToast("分享連結已損壞或不完整，請叫朋友用最新版重新按 🔗 分享");
      return;
    }
    if (trips.length >= MAX_TRIPS) {
      showToast(`行程已滿 ${MAX_TRIPS} 個，請先刪除舊行程再匯入`);
      return;
    }
    pendingImportTrip = decoded;
    const names = (decoded.routes || [])
      .map((r) => (!r.is_custom && BUILTIN_ROUTES[r.id] ? BUILTIN_ROUTES[r.id].name : r.name))
      .filter(Boolean);
    els.importTripSummary.innerHTML = `
      <div><strong>行程：</strong>${escapeHtml(decoded.originName)} ➔ ${escapeHtml(decoded.destName)}</div>
      <div style="margin-top:4px;"><strong>包含 ${decoded.routes.length} 條路線：</strong>${escapeHtml(names.join("、") || "自訂路線")}</div>
      <div style="margin-top:6px;font-size:12px;color:#94a3b8;">匯入時會自動配對最新全港運輸署車速探測器同沿途高清 CCTV。</div>`;
    els.importTripStatus.className = "form-status-box";
    els.importTripStatus.textContent = "";
    els.confirmImportTripBtn.disabled = false;
    els.confirmImportTripBtn.textContent = "✅ 立即匯入";
    els.importTripModal.classList.add("open");
  }

  function closeImportModal() {
    els.importTripModal.classList.remove("open");
    pendingImportTrip = null;
  }
  els.closeImportTripBtn.addEventListener("click", closeImportModal);
  els.cancelImportTripBtn.addEventListener("click", closeImportModal);

  els.confirmImportTripBtn.addEventListener("click", async () => {
    if (!pendingImportTrip) return;
    if (trips.length >= MAX_TRIPS) {
      els.importTripStatus.className = "form-status-box show err";
      els.importTripStatus.textContent = `行程已滿 ${MAX_TRIPS} 個，請先刪除舊行程再匯入`;
      return;
    }
    const decoded = pendingImportTrip;
    els.confirmImportTripBtn.disabled = true;
    els.confirmImportTripBtn.textContent = "⏳ 正在匯入及配對...";
    els.importTripStatus.className = "form-status-box show";
    els.importTripStatus.textContent = "正在準備全港運輸署探測器資料庫...";

    try {
      const finalRoutes = [];
      let catalog = null;
      const total = (decoded.routes || []).length;
      for (let i = 0; i < total; i++) {
        const rt = decoded.routes[i];
        if (!rt.is_custom || !rt.needs_compile) {
          finalRoutes.push(rt);
          continue;
        }
        if (!catalog) catalog = await ensureHkCatalog();
        els.importTripStatus.textContent = `正在自動配對第 ${i + 1}/${total} 條路線：${rt.name}...`;
        const parsed = await Engine.expandAndParseMapsUrl(rt.gmaps_url, (st) => {
          els.importTripStatus.textContent = `第 ${i + 1}/${total} 條（${rt.name}）：${st}`;
        });
        // Same toll auto-heal as "➕ 路線": if the stops / name clearly need a toll tunnel, never trace a toll-free detour
        const needsToll = Engine.inferStopsRequireTolls ? Engine.inferStopsRequireTolls(catalog, parsed.stops, rt.name || "") : false;
        const impAvoid = needsToll ? false : parsed.avoidTolls;
        const traced = await Engine.traceDrivingRoute(parsed.stops, impAvoid);
        const compiled = Engine.compileCustomRoute(catalog, traced, {
          cleanUrl: parsed.cleanUrl,
          avoidTolls: impAvoid,
          customName: rt.name,
        });
        delete compiled._preview;
        finalRoutes.push(compiled);
      }

      const newTrip = {
        id: `trip_${Date.now().toString(36)}`,
        originName: decoded.originName,
        destName: decoded.destName,
        routes: finalRoutes,
      };
      trips.push(newTrip);
      activeTripId = newTrip.id;
      currentDemo = "";
      saveTrips();
      renderTripTabs();
      closeImportModal();
      runCheck();
      showToast(`✅ 已成功匯入「${newTrip.originName} ➔ ${newTrip.destName}」！`);
    } catch (err) {
      els.importTripStatus.className = "form-status-box show err";
      els.importTripStatus.textContent = `匯入失敗：${err.message || err}`;
      els.confirmImportTripBtn.disabled = false;
      els.confirmImportTripBtn.textContent = "🔄 重試匯入";
    }
  });

  if (els.manualImportBtn) {
    els.manualImportBtn.addEventListener("click", () => {
      const raw = (els.manualImportInput.value || "").trim();
      if (!raw) {
        showToast("請先貼上分享訊息或連結");
        return;
      }
      const decoded = Engine.decodeTripShare(raw);
      if (!decoded) {
        showToast("無法解析此連結（可能被截斷），請叫朋友用 v36 重新按 🔗 分享");
        return;
      }
      els.tripModal.classList.remove("open");
      openImportModalWithDecoded(decoded);
    });
  }

  els.shareTripBtn.addEventListener("click", async () => {
    const trip = getActiveTrip();
    try {
      const code = Engine.encodeTripShare(trip);
      const base = `${window.location.origin}${window.location.pathname}`;
      const shareUrl = `${base}?import=${encodeURIComponent(code)}`;
      if (navigator.share) {
        await navigator.share({
          title: `今日行邊：${trip.originName} ➔ ${trip.destName}`,
          text: `用「今日行邊」匯入我設定好嘅「${trip.originName} ➔ ${trip.destName}」實時路況同 CCTV 路線：`,
          url: shareUrl,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        showToast("已複製短版行程分享連結！貼畀朋友一撳即匯入");
      } else {
        prompt("複製以下連結分享畀朋友：", shareUrl);
      }
    } catch (e) {
      if (e?.name !== "AbortError") showToast("分享連結產生失敗");
    }
  });

  function checkIncomingShareImport() {
    const params = new URLSearchParams(window.location.search);
    const imp = params.get("import");
    if (imp) {
      try {
        window.history.replaceState({}, "", window.location.pathname);
      } catch {}
      const decoded = Engine.decodeTripShare(imp);
      openImportModalWithDecoded(decoded);
      return { handledQuickShare: false };
    }

    // Android PWA / Browser Web Share Target (Google Maps "Share -> 今日行邊" or WhatsApp share)
    const sharedUrl = (params.get("shared_url") || "").trim();
    const sharedText = (params.get("shared_text") || "").trim();
    const sharedTitle = (params.get("shared_title") || "").trim();
    if (!sharedUrl && !sharedText && !sharedTitle) {
      return { handledQuickShare: false };
    }
    try {
      window.history.replaceState({}, "", window.location.pathname);
    } catch {}

    const combined = [sharedUrl, sharedText, sharedTitle].filter(Boolean).join("\n");
    if (/[?&]import=/.test(combined)) {
      const decoded = Engine.decodeTripShare(combined);
      if (decoded) {
        openImportModalWithDecoded(decoded);
        return { handledQuickShare: false };
      }
    }

    const urlMatch = combined.match(/https?:\/\/[^\s<>"]+/i);
    const extractedUrl = urlMatch ? urlMatch[0].trim() : combined.trim();
    activeTripId = QUICK_TAB_ID;
    currentDemo = "";
    if (els.quickUrlInput) els.quickUrlInput.value = extractedUrl;
    return {
      handledQuickShare: true,
      shareMeta: { sharedTitle, sharedText, sharedUrl },
    };
  }

  // --- Settings & Demo ---
  function syncDemoButtons() {
    document.querySelectorAll(".demo-btn-row .chip").forEach((c) => {
      c.classList.toggle("active", (c.dataset.demo || "") === currentDemo);
    });
  }

  document.querySelectorAll(".demo-btn-row .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      currentDemo = chip.dataset.demo || "";
      syncDemoButtons();
      els.settingsModal.classList.remove("open");
      runCheck();
    });
  });

  function syncSettingsUI() {
    els.autoCheckToggle.checked = prefs.autoCheck;
    els.autoMonitorToggle.checked = prefs.autoMonitor;
    els.autoSpeakToggle.checked = prefs.autoSpeak;
    syncDemoButtons();
    syncThemeAndAmbientUI();
  }

  // --- Day / Night Theme + Car Cockpit Ambient Lighting Engine ---
  const AMBIENT_COLORS = [
    { id: "ice", name: "冰川藍", c1: "#38bdf8", c2: "#0284c7" },
    { id: "emerald", name: "翡翠綠", c1: "#10b981", c2: "#059669" },
    { id: "amber", name: "琥珀金", c1: "#f59e0b", c2: "#ea580c" },
    { id: "violet", name: "賽博紫", c1: "#a855f7", c2: "#6366f1" },
    { id: "crimson", name: "跑車紅", c1: "#ef4444", c2: "#dc2626" },
    { id: "pink", name: "霓虹粉", c1: "#ec4899", c2: "#a855f7" },
    { id: "mint", name: "薄荷青", c1: "#14b8a6", c2: "#38bdf8" },
    { id: "pearl", name: "極光白", c1: "#e2e8f0", c2: "#94a3b8" },
  ];

  const AMBIENT_GRADIENTS = [
    { id: "aurora", name: "極光流彩", stops: ["#f59e0b", "#10b981", "#38bdf8", "#a855f7"] },
    { id: "ocean", name: "深海冰藍", stops: ["#06b6d4", "#3b82f6", "#6366f1", "#14b8a6"] },
    { id: "sunset", name: "落日跑車", stops: ["#ef4444", "#f97316", "#f59e0b", "#ec4899"] },
    { id: "cyber", name: "霓虹賽博", stops: ["#ec4899", "#a855f7", "#38bdf8", "#22d3ee"] },
  ];

  let ambientAudioCtx = null;
  let ambientAudioStream = null;
  let ambientAnalyser = null;
  let ambientRafId = null;
  let ambientSimMode = false;
  let ambientLastHue = 195;

  function resolveEffectiveTheme(mode) {
    if (mode === "day") return "day";
    if (mode === "auto") {
      const hkt = getHktNow();
      const mins = hkt.getHours() * 60 + hkt.getMinutes();
      return mins >= 390 && mins < 1110 ? "day" : "dark"; // 06:30–18:29 Day, 18:30–06:29 Night
    }
    return "dark";
  }

  function applyThemeMode() {
    const mode = prefs.themeMode || "dark";
    const eff = resolveEffectiveTheme(mode);
    document.body.classList.toggle("theme-day", eff === "day");
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", eff === "day" ? "#eef2f7" : "#080c14");
  }

  function stopAmbientAudio() {
    if (ambientRafId) {
      cancelAnimationFrame(ambientRafId);
      ambientRafId = null;
    }
    if (ambientAudioStream) {
      ambientAudioStream.getTracks().forEach((t) => {
        try { t.stop(); } catch {}
      });
      ambientAudioStream = null;
    }
    if (ambientAudioCtx) {
      try { ambientAudioCtx.close(); } catch {}
      ambientAudioCtx = null;
    }
    ambientAnalyser = null;
    ambientSimMode = false;
    document.documentElement.style.setProperty("--amb-beat", "1");
    if (els.ambientEqDock) {
      els.ambientEqDock.classList.remove("active");
      els.ambientEqDock.querySelectorAll(".ambient-eq-bar").forEach((b) => (b.style.transform = "scaleY(0.25)"));
    }
  }

  function hslToHex(h, s, l) {
    const hh = ((h % 360) + 360) % 360;
    const ss = s / 100;
    const ll = l / 100;
    const c = (1 - Math.abs(2 * ll - 1)) * ss;
    const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
    const m = ll - c / 2;
    let r = 0, g = 0, b = 0;
    if (hh < 60) { r = c; g = x; }
    else if (hh < 120) { r = x; g = c; }
    else if (hh < 180) { g = c; b = x; }
    else if (hh < 240) { g = x; b = c; }
    else if (hh < 300) { r = x; b = c; }
    else { r = c; b = x; }
    const toH = (v) => Math.round((v + m) * 255).toString(16).padStart(2, "0");
    return `#${toH(r)}${toH(g)}${toH(b)}`;
  }

  function runAmbientMusicLoop() {
    const bars = els.ambientEqDock ? Array.from(els.ambientEqDock.querySelectorAll(".ambient-eq-bar")) : [];
    const dataArr = ambientAnalyser ? new Uint8Array(ambientAnalyser.frequencyBinCount) : null;
    let smoothLevel = 0.25;
    let phase = 0;

    function tick() {
      if ((prefs.ambientMode || "off") !== "music") return;
      let bass = 0.25;
      const eqVals = [0.25, 0.35, 0.45, 0.35, 0.25];

      if (ambientAnalyser && dataArr && !ambientSimMode) {
        ambientAnalyser.getByteFrequencyData(dataArr);
        // Sample 5 frequency bands (sub-bass -> high-mid)
        const slices = [[1, 5], [5, 12], [12, 24], [24, 42], [42, 68]];
        slices.forEach(([s, e], i) => {
          let sum = 0;
          for (let k = s; k < Math.min(e, dataArr.length); k++) sum += dataArr[k];
          const avg = sum / Math.max(1, Math.min(e, dataArr.length) - s) / 255;
          eqVals[i] = Math.min(1, Math.max(0.14, avg * 1.65));
        });
        bass = (eqVals[0] * 0.55 + eqVals[1] * 0.3 + eqVals[2] * 0.15);
      } else {
        // Smooth rhythmic cabin-stereo simulation when mic isn't granted
        phase += 0.085;
        const beatPulse = Math.pow(Math.max(0, Math.sin(phase * 1.9)), 3);
        const midPulse = (Math.sin(phase * 3.1) + 1) * 0.35;
        bass = 0.22 + beatPulse * 0.72 + midPulse * 0.12;
        eqVals[0] = Math.min(1, 0.2 + beatPulse * 0.8);
        eqVals[1] = Math.min(1, 0.25 + beatPulse * 0.65 + midPulse * 0.25);
        eqVals[2] = Math.min(1, 0.3 + midPulse * 0.65);
        eqVals[3] = Math.min(1, 0.22 + Math.abs(Math.cos(phase * 2.4)) * 0.65);
        eqVals[4] = Math.min(1, 0.18 + Math.abs(Math.sin(phase * 3.7)) * 0.55);
      }

      smoothLevel = smoothLevel * 0.68 + bass * 0.32;
      if (smoothLevel > 0.56) {
        ambientLastHue = (ambientLastHue + 3.2 + smoothLevel * 5) % 360;
      } else {
        ambientLastHue = (ambientLastHue + 0.45) % 360;
      }

      const c1 = hslToHex(ambientLastHue, 92, 58);
      const c2 = hslToHex(ambientLastHue + 52, 92, 56);
      const beatScale = (0.55 + smoothLevel * 1.25).toFixed(2);
      document.documentElement.style.setProperty("--amb-c1", c1);
      document.documentElement.style.setProperty("--amb-c2", c2);
      document.documentElement.style.setProperty("--amb-beat", beatScale);

      bars.forEach((bar, i) => {
        bar.style.transform = `scaleY(${eqVals[i].toFixed(2)})`;
      });

      ambientRafId = requestAnimationFrame(tick);
    }

    if (els.ambientEqDock) els.ambientEqDock.classList.add("active");
    ambientRafId = requestAnimationFrame(tick);
  }

  async function startAmbientMusic(askMic) {
    stopAmbientAudio();
    if (els.ambientMusicStatus) {
      els.ambientMusicStatus.textContent = askMic ? "🎤 正在啟動咪高風感應車廂音響…" : "🎛️ 模擬音響節奏跳動中（隨時可點「🎵 隨音響」開啟實時收音）";
      els.ambientMusicStatus.classList.add("show");
    }
    if (askMic && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        ambientAudioStream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true },
        });
        const AC = window.AudioContext || window.webkitAudioContext;
        ambientAudioCtx = new AC();
        const src = ambientAudioCtx.createMediaStreamSource(ambientAudioStream);
        ambientAnalyser = ambientAudioCtx.createAnalyser();
        ambientAnalyser.fftSize = 256;
        ambientAnalyser.smoothingTimeConstant = 0.72;
        src.connect(ambientAnalyser);
        ambientSimMode = false;
        if (els.ambientMusicStatus) {
          els.ambientMusicStatus.textContent = "🎤 實時收音中：氣氛燈正跟隨車廂音響節拍跳動！";
          els.ambientMusicStatus.classList.add("show");
        }
        runAmbientMusicLoop();
        return;
      } catch {
        // Permission denied or unavailable -> graceful simulated beat mode
        ambientSimMode = true;
        if (els.ambientMusicStatus) {
          els.ambientMusicStatus.textContent = "🎛️ 未開啟咪高風權限，已自動啟用「模擬音響節奏跳動」";
          els.ambientMusicStatus.classList.add("show");
        }
        showToast("未開啟咪高風權限，已切換模擬音響節奏跳動");
        runAmbientMusicLoop();
        return;
      }
    }
    ambientSimMode = true;
    runAmbientMusicLoop();
  }

  function getAmbientBrightness() {
    if (typeof prefs.ambientBrightness === "number" && !Number.isNaN(prefs.ambientBrightness)) {
      return Math.min(150, Math.max(15, Math.round(prefs.ambientBrightness)));
    }
    if (prefs.ambientLevel === "low") return 55;
    if (prefs.ambientLevel === "high") return 140;
    return 100;
  }

  function applyAmbientBrightnessVars(pct) {
    const clamped = Math.min(150, Math.max(15, Number(pct) || 100));
    // Alpha ramps 0.22 -> 1.00 across 15%..100% and stays 1.00 above 100%
    const alpha = Math.min(1, 0.14 + (clamped / 100) * 0.86);
    // Glow spread ramps smoothly 0.45 -> 1.65 across 15%..150%
    const spread = 0.35 + (clamped / 100) * 0.85;
    document.documentElement.style.setProperty("--amb-alpha", alpha.toFixed(2));
    document.documentElement.style.setProperty("--amb-spread", spread.toFixed(2));
    if (els.ambientBrightnessVal) els.ambientBrightnessVal.textContent = `${Math.round(clamped)}%`;
    if (els.ambientBrightnessSlider && Number(els.ambientBrightnessSlider.value) !== Math.round(clamped)) {
      els.ambientBrightnessSlider.value = String(Math.round(clamped));
    }
  }

  function applyAmbientLighting(userTriggered = false) {
    if (!["off", "solid", "gradient", "breathe", "music"].includes(prefs.ambientMode || "off")) prefs.ambientMode = "off";
    const mode = prefs.ambientMode || "off";
    const pct = getAmbientBrightness();
    const colorId = prefs.ambientColor || "ice";
    const gradId = prefs.ambientGradient || "aurora";

    document.body.classList.remove("ambient-on", "amb-solid", "amb-gradient", "amb-breathe", "amb-music");

    if (mode !== "music") {
      stopAmbientAudio();
      if (els.ambientMusicStatus) {
        els.ambientMusicStatus.textContent = "";
        els.ambientMusicStatus.classList.remove("show");
      }
    }

    applyAmbientBrightnessVars(pct);

    if (mode === "off") return;

    document.body.classList.add("ambient-on", `amb-${mode}`);

    if (mode === "gradient") {
      const g = AMBIENT_GRADIENTS.find((x) => x.id === gradId) || AMBIENT_GRADIENTS[0];
      document.documentElement.style.setProperty("--amb-c1", g.stops[0]);
      document.documentElement.style.setProperty("--amb-c2", g.stops[2]);
      document.documentElement.style.setProperty("--amb-grad", `linear-gradient(90deg, ${g.stops.join(", ")}, ${g.stops[0]})`);
    } else if (mode === "music") {
      startAmbientMusic(userTriggered);
    } else {
      const col = AMBIENT_COLORS.find((x) => x.id === colorId) || AMBIENT_COLORS[0];
      document.documentElement.style.setProperty("--amb-c1", col.c1);
      document.documentElement.style.setProperty("--amb-c2", col.c2);
    }
  }

  function syncThemeAndAmbientUI() {
    const tMode = prefs.themeMode || "dark";
    const aMode = prefs.ambientMode || "off";
    const aColor = prefs.ambientColor || "ice";
    const aGrad = prefs.ambientGradient || "aurora";
    const aPct = getAmbientBrightness();

    if (els.themeModeRow) {
      els.themeModeRow.querySelectorAll("[data-theme]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.theme === tMode);
      });
    }
    if (els.ambientModeRow) {
      els.ambientModeRow.querySelectorAll("[data-ambient]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.ambient === aMode);
      });
    }
    applyAmbientBrightnessVars(aPct);

    if (els.ambientSwatchesWrap) {
      els.ambientSwatchesWrap.style.display = aMode === "off" ? "none" : "flex";
    }
    if (els.ambientSwatches) {
      if (aMode === "gradient") {
        if (els.ambientSwatchLabel) els.ambientSwatchLabel.textContent = "揀選流光漸變主題：";
        els.ambientSwatches.innerHTML = AMBIENT_GRADIENTS.map(
          (g) => `
          <button type="button" class="amb-grad-pill ${g.id === aGrad ? "active" : ""}" data-amb-grad="${g.id}">
            <span class="amb-grad-bar" style="background:linear-gradient(90deg,${g.stops.join(",")});"></span>
            <span>${g.name}</span>
          </button>`
        ).join("");
        els.ambientSwatches.querySelectorAll("[data-amb-grad]").forEach((btn) => {
          btn.addEventListener("click", () => {
            prefs.ambientGradient = btn.dataset.ambGrad;
            savePrefs(prefs);
            syncThemeAndAmbientUI();
            applyAmbientLighting(false);
          });
        });
      } else if (aMode === "music") {
        if (els.ambientSwatchLabel) els.ambientSwatchLabel.textContent = "音樂律動會隨低音節拍自動變換炫彩：";
        els.ambientSwatches.innerHTML = "";
      } else {
        if (els.ambientSwatchLabel) els.ambientSwatchLabel.textContent = "揀選氣氛燈顏色：";
        els.ambientSwatches.innerHTML = AMBIENT_COLORS.map(
          (c) => `
          <button type="button" class="amb-color-dot ${c.id === aColor ? "active" : ""}" data-amb-color="${c.id}" title="${c.name}" aria-label="${c.name}" style="background:linear-gradient(135deg,${c.c1},${c.c2});"></button>`
        ).join("");
        els.ambientSwatches.querySelectorAll("[data-amb-color]").forEach((btn) => {
          btn.addEventListener("click", () => {
            prefs.ambientColor = btn.dataset.ambColor;
            savePrefs(prefs);
            syncThemeAndAmbientUI();
            applyAmbientLighting(false);
          });
        });
      }
    }
  }

  if (els.themeModeRow) {
    els.themeModeRow.querySelectorAll("[data-theme]").forEach((btn) => {
      btn.addEventListener("click", () => {
        prefs.themeMode = btn.dataset.theme;
        savePrefs(prefs);
        applyThemeMode();
        syncThemeAndAmbientUI();
      });
    });
  }

  if (els.ambientModeRow) {
    els.ambientModeRow.querySelectorAll("[data-ambient]").forEach((btn) => {
      btn.addEventListener("click", () => {
        prefs.ambientMode = btn.dataset.ambient;
        savePrefs(prefs);
        syncThemeAndAmbientUI();
        applyAmbientLighting(true);
      });
    });
  }

  if (els.ambientBrightnessSlider) {
    els.ambientBrightnessSlider.addEventListener("input", () => {
      const val = Number(els.ambientBrightnessSlider.value) || 100;
      prefs.ambientBrightness = val;
      applyAmbientBrightnessVars(val);
    });
    els.ambientBrightnessSlider.addEventListener("change", () => {
      prefs.ambientBrightness = Number(els.ambientBrightnessSlider.value) || 100;
      savePrefs(prefs);
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && (prefs.ambientMode || "off") === "music") {
      stopAmbientAudio();
    } else if (!document.hidden) {
      applyThemeMode();
      if ((prefs.ambientMode || "off") === "music") {
        startAmbientMusic(false);
      }
    }
  });

  applyThemeMode();
  applyAmbientLighting(false);
  syncSettingsUI();
  setInterval(applyThemeMode, 60000);

  els.openSettingsBtn.addEventListener("click", () => {
    syncSettingsUI();
    els.settingsModal.classList.add("open");
  });
  els.closeSettingsBtn.addEventListener("click", () => els.settingsModal.classList.remove("open"));
  els.settingsModal.addEventListener("click", (e) => e.target === els.settingsModal && els.settingsModal.classList.remove("open"));

  els.testAlertPopupBtn.addEventListener("click", () => {
    els.settingsModal.classList.remove("open");
    const sampleItems =
      latestEvaluated && latestEvaluated.length > 0
        ? latestEvaluated
        : Object.values(BUILTIN_ROUTES).map((tpl) => ({
            route: {
              ...tpl,
              duration_min: tpl.baseline_minutes,
              toll: { total_hkd: tpl.tunnels && tpl.tunnels.length ? 35 : 0 },
              nav_links: buildGmapsNavLink(tpl.gmaps_url),
            },
            badge: { level: 0, label: "暢順" },
          }));
    const simTarget = sampleItems[sampleItems.length - 1]?.route || sampleItems[0]?.route;
    showEscalationPopup(
      [
        {
          routeId: simTarget ? simTarget.id : "tolo",
          routeName: simTarget ? simTarget.name : "吐露港公路",
          routeShort: simTarget ? simTarget.short_name : "吐露港公路",
          fromLevel: 0,
          toLevel: 2,
          fromText: "🟢 暢順",
          toText: "🔴 塞車/撞車",
          fromShort: "綠燈暢順",
          toShort: "紅燈撞車塞車",
          reason: `（模擬警報）${simTarget ? simTarget.name : "吐露港公路"}前方出現交通意外，車速急跌至 16 km/h。`,
        },
      ],
      sampleItems
    );
  });

  els.resetDefaultTripBtn.addEventListener("click", () => {
    if (!confirm("要還原預設示範行程「元朗天后廟 ➔ 大圍培僑書院」（4 條路線）嗎？（唔會刪除你其他自訂行程）")) return;
    const defTrip = createDefaultDemoTrip();
    const idx = trips.findIndex((t) => t.id === defTrip.id);
    if (idx >= 0) trips[idx] = defTrip;
    else if (trips.length < MAX_TRIPS) trips.unshift(defTrip);
    else trips[0] = defTrip;
    activeTripId = defTrip.id;
    currentDemo = "";
    saveTrips();
    renderTripTabs();
    els.settingsModal.classList.remove("open");
    runCheck(true);
    showToast("已還原預設行程");
  });

  els.saveSettingsBtn.addEventListener("click", () => {
    prefs.autoCheck = els.autoCheckToggle.checked;
    prefs.autoMonitor = els.autoMonitorToggle.checked;
    prefs.autoSpeak = els.autoSpeakToggle.checked;
    savePrefs(prefs);
    els.settingsModal.classList.remove("open");
    startAutoMonitor();
    runCheck(true);
  });

  els.topRefreshBtn.addEventListener("click", () => runCheck(true));
  els.exitDemoBtn.addEventListener("click", () => {
    currentDemo = "";
    syncDemoButtons();
    if (els.demoActiveBar) els.demoActiveBar.classList.remove("show");
    runCheck(true);
  });

  els.closeEscalationBtn.addEventListener("click", () => els.escalationModal.classList.remove("open"));
  els.escalationModal.addEventListener("click", (e) => e.target === els.escalationModal && els.escalationModal.classList.remove("open"));
  els.closeCctvBtn.addEventListener("click", () => els.cctvModal.classList.remove("open"));
  els.cctvModal.addEventListener("click", (e) => e.target === els.cctvModal && els.cctvModal.classList.remove("open"));

  // --- Live Time-Varying Tunnel Toll Board (Topbar Pill + Modal) ---
  const WEEKDAYS_HK = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
  const TOLL_AUTO_REFRESH_SEC = 15;
  let selectedVehicle = prefs.vehicleType || "private_car";
  let tollBoardTimerId = null;
  let tollCountdownSec = TOLL_AUTO_REFRESH_SEC;
  let tollLastMinute = -1;

  function formatHms(d) {
    return [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, "0")).join(":");
  }

  function updateTollClockDisplay(nowHkt, isHoliday) {
    if (!els.tollBoardClock) return;
    const dayName = WEEKDAYS_HK[nowHkt.getDay()];
    const holTag = isHoliday
      ? nowHkt.getDay() === 0
        ? "假日"
        : "公眾假期"
      : "平日／周六";
    const cdText = tollCountdownSec <= 0 ? "即時更新中…" : `${tollCountdownSec}s 後自動更新`;
    els.tollBoardClock.innerHTML =
      `<span style="font-variant-numeric:tabular-nums;">🕒 ${formatHms(nowHkt)} · ${dayName}（${holTag}）</span>` +
      `<span class="toll-live-countdown"><span class="toll-live-pulse"></span>${cdText}</span>`;
  }

  function renderTollBoard(updateModalContent = false) {
    if (!Engine || typeof Engine.getLiveTimeVaryingTolls !== "function") return;
    const nowHkt = getHktNow();
    const data = Engine.getLiveTimeVaryingTolls(nowHkt, selectedVehicle);

    if (els.tollPillIcon) els.tollPillIcon.textContent = data.vehicle.icon;
    if (els.tollPillDot) {
      els.tollPillDot.className = `toll-pill-dot tier-${data.overallTier}`;
    }

    if (!updateModalContent || !els.tollBoardList) return;

    tollLastMinute = nowHkt.getMinutes();
    updateTollClockDisplay(nowHkt, data.isHoliday);

    if (els.vehiclePickerRow) {
      els.vehiclePickerRow.innerHTML = (Engine.VEHICLE_CLASSES || [])
        .map(
          (vc) => `
          <button class="vehicle-chip ${vc.id === selectedVehicle ? "active" : ""}" type="button" data-vehicle="${vc.id}" role="tab" aria-selected="${vc.id === selectedVehicle}">
            <span class="vehicle-chip-icon">${vc.icon}</span>
            <span class="vehicle-chip-label">${vc.label}</span>
          </button>`
        )
        .join("");
      els.vehiclePickerRow.querySelectorAll(".vehicle-chip").forEach((btn) => {
        btn.addEventListener("click", () => {
          selectedVehicle = btn.dataset.vehicle || "private_car";
          prefs.vehicleType = selectedVehicle;
          savePrefs(prefs);
          tollCountdownSec = TOLL_AUTO_REFRESH_SEC;
          renderTollBoard(true);
          if (latestEvaluated && latestEvaluated.length > 0 && !currentDemo) {
            renderActiveTripImmediate();
          }
        });
      });
    }

    els.tollBoardList.innerHTML = data.items
      .map(
        (item) => `
        <div class="toll-tunnel-card tier-${item.tier}">
          <div class="toll-tunnel-left">
            <div class="toll-tunnel-name-row">
              <span class="toll-tunnel-name">${escapeHtml(item.name)}</span>
              <span class="toll-tier-badge tier-${item.tier}">${escapeHtml(item.tierLabel)}</span>
            </div>
            <div class="toll-tunnel-next">${escapeHtml(item.nextNote)}</div>
            <div class="toll-tunnel-range">${escapeHtml(item.rangeText)}</div>
          </div>
          <div class="toll-tunnel-price tier-${item.tier}">${escapeHtml(item.feeText)}</div>
        </div>`
      )
      .join("");
  }

  function closeTollBoardModal() {
    if (els.tollBoardModal) els.tollBoardModal.classList.remove("open");
    if (tollBoardTimerId) {
      clearInterval(tollBoardTimerId);
      tollBoardTimerId = null;
    }
  }

  if (els.openTollBoardBtn && els.tollBoardModal) {
    els.openTollBoardBtn.addEventListener("click", () => {
      tollCountdownSec = TOLL_AUTO_REFRESH_SEC;
      renderTollBoard(true);
      els.tollBoardModal.classList.add("open");
      if (tollBoardTimerId) clearInterval(tollBoardTimerId);
      tollBoardTimerId = setInterval(() => {
        if (!els.tollBoardModal.classList.contains("open")) {
          closeTollBoardModal();
          return;
        }
        const nowHkt = getHktNow();
        tollCountdownSec -= 1;
        if (tollCountdownSec <= 0 || nowHkt.getMinutes() !== tollLastMinute) {
          tollCountdownSec = TOLL_AUTO_REFRESH_SEC;
          renderTollBoard(true);
        } else {
          updateTollClockDisplay(nowHkt, Engine.isHkHoliday ? Engine.isHkHoliday(nowHkt) : nowHkt.getDay() === 0);
        }
      }, 1000);
    });
    if (els.closeTollBoardBtn) els.closeTollBoardBtn.addEventListener("click", closeTollBoardModal);
    els.tollBoardModal.addEventListener("click", (e) => {
      if (e.target === els.tollBoardModal) closeTollBoardModal();
    });
  }

  renderTollBoard(false);
  setInterval(() => renderTollBoard(false), 30000);

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    els.installBanner.classList.add("show");
  });

  els.installPwaBtn.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    els.installBanner.classList.remove("show");
  });

  if (els.copyAppUrlBtn) {
    els.copyAppUrlBtn.addEventListener("click", async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(APP_DOWNLOAD_URL);
          showToast("✅ 已複製「今日行邊」下載網址！");
        } else {
          prompt("複製以下「今日行邊」下載網址：", APP_DOWNLOAD_URL);
        }
      } catch {
        prompt("複製以下「今日行邊」下載網址：", APP_DOWNLOAD_URL);
      }
    });
  }

  if (els.shareAppDownloadBtn) {
    els.shareAppDownloadBtn.addEventListener("click", async () => {
      const shareText = `推薦免費香港實時路況 App《今日行邊》🚗 貼上 Google Maps 路線即睇各段車速、慢車 CCTV 同塞車提示（Android Chrome / iPhone Safari 打開即可安裝到桌面）：`;
      try {
        if (navigator.share) {
          await navigator.share({
            title: "今日行邊｜香港實時路況及 CCTV",
            text: shareText,
            url: APP_DOWNLOAD_URL,
          });
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(`${shareText}\n${APP_DOWNLOAD_URL}`);
          showToast("✅ 已複製邀請訊息同下載連結！直接貼去 WhatsApp 就得");
        } else {
          prompt("複製以下下載連結分享畀朋友：", APP_DOWNLOAD_URL);
        }
      } catch (e) {
        if (e?.name !== "AbortError") showToast("未能開啟分享，請撳「📋 複製」");
      }
    });
  }

  if (els.settingsInstallPwaBtn) {
    els.settingsInstallPwaBtn.addEventListener("click", async () => {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        els.installBanner.classList.remove("show");
        return;
      }
      const isStandalone =
        (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
        window.navigator.standalone === true;
      if (isStandalone) {
        showToast("✅ 你已經安裝咗「今日行邊」喺手機桌面！");
      } else {
        showToast("請用 Chrome 撳右上角「⋮ ➔ 安裝應用程式」或 Safari「分享 ↑ ➔ 加入主畫面」");
      }
    });
  }

  let swReg = null;
  let blockSwReload = false;
  if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker
      .register("./sw.js")
      .then((reg) => {
        swReg = reg;
        reg.update().catch(() => {});
      })
      .catch(() => {});
    let reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      // Never wipe an active Google Maps share / WhatsApp import or double-reload on initial SW install!
      if (!hadController || blockSwReload || quickAnalyzing) return;
      if (!reloaded) {
        reloaded = true;
        window.location.reload();
      }
    });
  }

  els.topRefreshBtn.addEventListener("click", () => {
    if (swReg) swReg.update().catch(() => {});
  });

  // Boot
  const incomingShare = checkIncomingShareImport();
  if ((incomingShare && incomingShare.handledQuickShare) || (els.importTripModal && els.importTripModal.classList.contains("open"))) {
    blockSwReload = true;
  }
  renderTripTabs();
  startAutoMonitor();
  if (incomingShare && incomingShare.handledQuickShare) {
    if (quickState.routes.length > 0) renderActiveTripImmediate();
    showToast("📲 已收到分享連結，自動貼入「⚡ 快速查詢」分析中...");
    runQuickLinkCheck(null, incomingShare.shareMeta || null).finally(() => {
      if (els.lastCheckedText && els.lastCheckedText.textContent === "載入中...") {
        runCheck(false);
      }
    });
  } else if (isQuickMode() && quickState.routes.length > 0 && quickState.ver !== QUICK_ROUTE_VER && quickState.sourceUrl) {
    // Auto-upgrade stale quick-check routes cached from older engine versions (e.g. v80 tunnel-bore waypoints)
    if (els.quickUrlInput && !els.quickUrlInput.value) els.quickUrlInput.value = quickState.sourceUrl;
    renderActiveTripImmediate();
    showToast("🔄 正自動升級快速查詢路線為最新露天中途點＋免隧道費版本...");
    runQuickLinkCheck(null).finally(() => {
      if (els.lastCheckedText && els.lastCheckedText.textContent === "載入中...") {
        runCheck(false);
      }
    });
  } else {
    const urlParams = new URLSearchParams(window.location.search);
    if (prefs.autoCheck || urlParams.get("autocheck") === "1") runCheck();
  }
})();
