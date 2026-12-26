(() => {
  const APP_VERSION = "v30";
  const STORAGE_KEY = "tolo_static_pwa_v3";
  const AUTO_REFRESH_SECONDS = 60;

  const ORIGINS = {
    taishuha: {
      id: "taishuha",
      name: "元朗天后廟",
      gmaps_query: "元朗大樹下天后古廟",
      lat: 22.4288,
      lng: 114.0346,
    },
    kauhui: {
      id: "kauhui",
      name: "元朗舊墟天后廟",
      gmaps_query: "元朗舊墟天后古廟",
      lat: 22.4480,
      lng: 114.0322,
    },
  };

  const DEST = {
    id: "puikiu",
    name: "大圍培僑書院",
    gmaps_query: "大圍培僑書院",
    lat: 22.3746,
    lng: 114.1733,
  };

  const ROUTE_TEMPLATES = [
    {
      id: "tolo",
      name: "吐露港公路",
      short_name: "吐露港公路",
      baseline_minutes: 29,
      distance_km: 32.5,
      via: [{ lat: 22.4265, lng: 114.2055 }],
      gmaps_direct_url: {
        yl_to_tw: "https://www.google.com/maps/dir/22.430695,114.0373031/%E5%A4%A7%E5%9C%8D/%E5%9F%B9%E5%83%91%E6%9B%B8%E9%99%A2/data=!4m19!4m18!1m1!4e1!1m5!1m4!1s0x3404070974c05b8d:0x88fb0052e6a45f00!8m2!3d22.371979!4d114.1750433!1m5!1m4!1s0x3404070a1c7b4797:0x6b3ad51bc06ae438!8m2!3d22.374391199999998!4d114.17345239999999!2m2!2b1!11b1!3e0",
      },
      nav_waypoint: { yl_to_tw: "吐露港公路, 香港", tw_to_yl: "吐露港公路, 香港" },
    },
    {
      id: "tailam_shingmun",
      name: "大欖隧道 ➔ 城門隧道",
      short_name: "大欖＋城隧",
      baseline_minutes: 32,
      distance_km: 28.6,
      via: [
        { lat: 22.4110, lng: 114.0630 },
        { lat: 22.3820, lng: 114.1475 },
      ],
      gmaps_direct_url: {
        yl_to_tw: "https://www.google.com/maps/dir/22.4306744,114.0373271/%E5%9F%B9%E5%83%91%E6%9B%B8%E9%99%A2/data=!4m12!4m11!1m1!4e1!1m5!1m4!1s0x3404070a1c7b4797:0x6b3ad51bc06ae438!8m2!3d22.374391199999998!4d114.17345239999999!2m1!11b1!3e0",
      },
      nav_waypoint: {
        yl_to_tw: "大欖隧道, 香港|城門隧道, 香港",
        tw_to_yl: "城門隧道, 香港|大欖隧道, 香港",
      },
    },
    {
      id: "tailam_taiporoad",
      name: "大欖隧道 ➔ 大埔道",
      short_name: "大欖＋大埔道",
      baseline_minutes: 34,
      distance_km: 29.4,
      via: [
        { lat: 22.4110, lng: 114.0630 },
        { lat: 22.3552, lng: 114.1582 },
      ],
      gmaps_direct_url: {
        yl_to_tw: "https://www.google.com/maps/dir/22.4306901,114.0373293/Tai+Po+Road/%E5%9F%B9%E5%83%91%E6%9B%B8%E9%99%A2/data=!4m18!4m17!1m1!4e1!1m5!1m4!1s0x3404074c55c2617b:0x8b4a1b8e004444b4!8m2!3d22.3535889!4d114.1572807!1m5!1m4!1s0x3404070a1c7b4797:0x6b3ad51bc06ae438!8m2!3d22.374391199999998!4d114.17345239999999!2m1!11b1!3e0",
      },
      nav_waypoint: { yl_to_tw: "22.3552,114.1582", tw_to_yl: "22.3544,114.1580" },
    },
    {
      id: "tmr_taiporoad",
      name: "屯門公路 ➔ 大埔道",
      short_name: "屯公＋大埔道",
      baseline_minutes: 42,
      distance_km: 39.8,
      via: [
        { lat: 22.3646, lng: 114.0418 },
        { lat: 22.3552, lng: 114.1582 },
      ],
      gmaps_direct_url: {
        yl_to_tw: "https://www.google.com/maps/dir/22.430677,114.0373471/22.3646195,114.0418202/22.370366,114.172765/%E5%9F%B9%E5%83%91%E6%9B%B8%E9%99%A2/data=!4m17!4m16!1m1!4e1!1m1!4e1!1m1!4e1!1m5!1m4!1s0x3404070a1c7b4797:0x6b3ad51bc06ae438!8m2!3d22.374391199999998!4d114.17345239999999!2m2!2b1!11b1!3e0",
      },
      nav_waypoint: {
        yl_to_tw: "22.3646,114.0418|22.3552,114.1582",
        tw_to_yl: "22.3544,114.1580|22.3646,114.0418",
      },
    },
  ];

  // Live-verified working HK Transport Dept cameras — 100% strictly ON-ROUTE and ordered LEFT-TO-RIGHT (元朗天后廟 ➔ 大圍培僑書院)
  const ROUTE_CAMERAS = {
    tolo: [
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
    tailam_shingmun: [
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
    tailam_taiporoad: [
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
    tmr_taiporoad: [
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
  };

  // Corridor-specific verification links shown ONLY under a route's CCTV when Yellow or Red
  const ROUTE_VERIFY_LINKS = {
    tolo: [
      { tag: "Threads", label: "吐露港最新實況貼文", url: "https://www.threads.net/search?q=%E5%90%90%E9%9C%B2%E6%B8%AF&serp_type=recent" },
      { tag: "Facebook", label: "搜尋「吐露港 撞車」即時報料", url: "https://m.facebook.com/search/posts/?q=%E5%90%90%E9%9C%B2%E6%B8%AF%20%E6%92%9E%E8%BB%8A" },
      { tag: "Telegram", label: "全港交通消息 @HK_Traffic_News", url: "https://t.me/s/HK_Traffic_News" },
      { tag: "商台 881", label: "《馬路的事》即時交通消息", url: "https://www.881903.com/news/traffic" },
      { tag: "運輸署", label: "官方特別交通消息", url: "https://www.td.gov.hk/tc/special_news/spnews.htm" },
    ],
    tailam_shingmun: [
      { tag: "Threads", label: "大欖／城門隧道最新實況貼文", url: "https://www.threads.net/search?q=%E5%A4%A7%E6%AC%96%E9%9A%A7%E9%81%93%20OR%20%E5%9F%8E%E9%96%80%E9%9A%A7%E9%81%93&serp_type=recent" },
      { tag: "Facebook", label: "搜尋「大欖／城門隧道 撞車」報料", url: "https://m.facebook.com/search/posts/?q=%E5%A4%A7%E6%AC%96%E9%9A%A7%E9%81%93%20%E6%92%9E%E8%BB%8A" },
      { tag: "Telegram", label: "全港交通消息 @HK_Traffic_News", url: "https://t.me/s/HK_Traffic_News" },
      { tag: "商台 881", label: "《馬路的事》即時交通消息", url: "https://www.881903.com/news/traffic" },
      { tag: "運輸署", label: "官方特別交通消息", url: "https://www.td.gov.hk/tc/special_news/spnews.htm" },
    ],
    tailam_taiporoad: [
      { tag: "Threads", label: "大欖／大埔道最新實況貼文", url: "https://www.threads.net/search?q=%E5%A4%A7%E6%AC%96%E9%9A%A7%E9%81%93%20OR%20%E5%A4%A7%E5%9F%94%E9%81%93&serp_type=recent" },
      { tag: "Facebook", label: "搜尋「大埔道 撞車／塞車」報料", url: "https://m.facebook.com/search/posts/?q=%E5%A4%A7%E5%9F%94%E9%81%93%20%E6%92%9E%E8%BB%8A" },
      { tag: "Telegram", label: "全港交通消息 @HK_Traffic_News", url: "https://t.me/s/HK_Traffic_News" },
      { tag: "商台 881", label: "《馬路的事》即時交通消息", url: "https://www.881903.com/news/traffic" },
      { tag: "運輸署", label: "官方特別交通消息", url: "https://www.td.gov.hk/tc/special_news/spnews.htm" },
    ],
    tmr_taiporoad: [
      { tag: "Threads", label: "屯門公路／大埔道最新實況貼文", url: "https://www.threads.net/search?q=%E5%B1%AF%E9%96%80%E5%85%AC%E8%B7%AF%20OR%20%E5%A4%A7%E5%9F%94%E9%81%93&serp_type=recent" },
      { tag: "Facebook", label: "搜尋「屯門公路 撞車／塞車」報料", url: "https://m.facebook.com/search/posts/?q=%E5%B1%AF%E9%96%80%E5%85%AC%E8%B7%AF%20%E6%92%9E%E8%BB%8A" },
      { tag: "Telegram", label: "全港交通消息 @HK_Traffic_News", url: "https://t.me/s/HK_Traffic_News" },
      { tag: "商台 881", label: "《馬路的事》即時交通消息", url: "https://www.881903.com/news/traffic" },
      { tag: "運輸署", label: "官方特別交通消息", url: "https://www.td.gov.hk/tc/special_news/spnews.htm" },
    ],
  };

  function resolveIncidentUrl(inc) {
    if (inc.url) return inc.url;
    const src = String(inc.source || "");
    if (src.includes("Telegram") || src.includes("TG")) return "https://t.me/s/HK_Traffic_News";
    if (src.includes("運輸署")) return "https://www.td.gov.hk/tc/special_news/spnews.htm";
    if (src.includes("881") || src.includes("商台")) return "https://www.881903.com/news/traffic";
    if (src.includes("RTHK") || src.includes("港台")) return "https://news.rthk.hk/rthk/ch/traffic-news.htm";
    return "https://www.td.gov.hk/tc/special_news/spnews.htm";
  }

  const defaultPrefs = {
    direction: "yl_to_tw",
    originVariant: "taishuha",
    autoCheck: true,
    autoMonitor: true,
    autoSpeak: false,
  };

  function loadPrefs() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return { ...defaultPrefs, ...saved };
    } catch {
      return { ...defaultPrefs };
    }
  }

  function savePrefs(p) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    } catch {}
  }

  const prefs = loadPrefs();
  // One-way locked: 元朗天后廟 ➔ 大圍培僑書院 (return trip disabled)
  prefs.direction = "yl_to_tw";
  const params = new URLSearchParams(window.location.search);

  let currentDemo = "";
  let latestTtsScript = "";
  let deferredInstallPrompt = null;
  let lastRouteLevels = {}; // Track previous severity per route: { tolo: 0|1|2, ... }
  let monitorCountdown = AUTO_REFRESH_SECONDS;
  let monitorTimerId = null;
  let isChecking = false;

  const els = {
    lastCheckedText: document.getElementById("lastCheckedText"),
    originLabel: document.getElementById("originLabel"),
    destLabel: document.getElementById("destLabel"),
    swapDirectionBtn: document.getElementById("swapDirectionBtn"),
    topRefreshBtn: document.getElementById("topRefreshBtn"),
    demoActiveBar: document.getElementById("demoActiveBar"),
    demoActiveText: document.getElementById("demoActiveText"),
    exitDemoBtn: document.getElementById("exitDemoBtn"),
    verdictCard: document.getElementById("verdictCard"),
    statusPill: document.getElementById("statusPill"),
    verdictHeadline: document.getElementById("verdictHeadline"),
    accidentTimeBadge: document.getElementById("accidentTimeBadge"),
    verdictSummary: document.getElementById("verdictSummary"),
    speakBtn: document.getElementById("speakBtn"),
    routesList: document.getElementById("routesList"),
    footerMeta: document.getElementById("footerMeta"),
    installBanner: document.getElementById("installBanner"),
    installPwaBtn: document.getElementById("installPwaBtn"),
    settingsModal: document.getElementById("settingsModal"),
    openSettingsBtn: document.getElementById("openSettingsBtn"),
    closeSettingsBtn: document.getElementById("closeSettingsBtn"),
    originVariantSelect: document.getElementById("originVariantSelect"),
    autoCheckToggle: document.getElementById("autoCheckToggle"),
    autoMonitorToggle: document.getElementById("autoMonitorToggle"),
    autoSpeakToggle: document.getElementById("autoSpeakToggle"),
    testAlertPopupBtn: document.getElementById("testAlertPopupBtn"),
    saveSettingsBtn: document.getElementById("saveSettingsBtn"),
    cctvModal: document.getElementById("cctvModal"),
    cctvModalTitle: document.getElementById("cctvModalTitle"),
    cctvModalImg: document.getElementById("cctvModalImg"),
    closeCctvBtn: document.getElementById("closeCctvBtn"),
    escalationModal: document.getElementById("escalationModal"),
    escalationSheet: document.getElementById("escalationSheet"),
    escalationBadge: document.getElementById("escalationBadge"),
    escalationTitle: document.getElementById("escalationTitle"),
    escalationList: document.getElementById("escalationList"),
    escalationNavBtn: document.getElementById("escalationNavBtn"),
    closeEscalationBtn: document.getElementById("closeEscalationBtn"),
  };

  function getHktNow() {
    const now = new Date();
    return new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 8 * 3600000);
  }

  function formatHm(d) {
    return [d.getHours(), d.getMinutes()].map((n) => String(n).padStart(2, "0")).join(":");
  }

  function formatHms(d) {
    return [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, "0")).join(":");
  }

  function calcTaiLamToll(hktDate) {
    if (hktDate.getDay() === 0) return { toll: 18, label: "周日" };
    const mins = hktDate.getHours() * 60 + hktDate.getMinutes();
    const m = (h, mm) => h * 60 + mm;
    if (mins <= m(7, 14) || mins >= m(19, 26)) return { toll: 18, label: "非繁忙" };
    if (mins >= m(7, 41) && mins <= m(9, 44)) return { toll: 45, label: "繁忙" };
    if (mins >= m(9, 59) && mins <= m(17, 14)) return { toll: 30, label: "一般" };
    if (mins >= m(17, 29) && mins <= m(18, 59)) return { toll: 45, label: "繁忙" };
    if (mins >= m(7, 15) && mins <= m(7, 40)) {
      return { toll: Math.min(45, 18 + (Math.floor((mins - m(7, 15)) / 2) + 1) * 2), label: "過渡" };
    }
    if (mins >= m(9, 45) && mins <= m(9, 58)) {
      return { toll: Math.max(30, 45 - (Math.floor((mins - m(9, 45)) / 2) + 1) * 2), label: "過渡" };
    }
    if (mins >= m(17, 15) && mins <= m(17, 28)) {
      return { toll: Math.min(45, 30 + (Math.floor((mins - m(17, 15)) / 2) + 1) * 2), label: "過渡" };
    }
    if (mins >= m(19, 0) && mins <= m(19, 25)) {
      return { toll: Math.max(18, 45 - (Math.floor((mins - m(19, 0)) / 2) + 1) * 2), label: "過渡" };
    }
    return { toll: 30, label: "一般" };
  }

  function calcRouteToll(routeId, hktDate) {
    if (routeId === "tolo" || routeId === "tmr_taiporoad") return { total_hkd: 0, label: "免隧道費 $0", detail: "$0" };
    const tl = calcTaiLamToll(hktDate);
    if (routeId === "tailam_shingmun") {
      const total = tl.toll + 8;
      return { total_hkd: total, label: `隧道 $${total}（欖$${tl.toll}+城$8）`, detail: `$${total}` };
    }
    return { total_hkd: tl.toll, label: `隧道 $${tl.toll}（大欖${tl.label}）`, detail: `$${tl.toll}` };
  }

  function isAndroid() {
    return /Android/i.test(navigator.userAgent || "");
  }

  function buildNavLinks(origin, dest, singleWaypoint, directGmapsUrl) {
    let gWebUrl;
    if (directGmapsUrl) {
      gWebUrl = directGmapsUrl;
    } else {
      const gObj = {
        api: "1",
        origin: origin.gmaps_query || `${origin.lat},${origin.lng}`,
        destination: dest.gmaps_query || `${dest.lat},${dest.lng}`,
        travelmode: "driving",
      };
      if (singleWaypoint) gObj.waypoints = singleWaypoint;
      gWebUrl = `https://www.google.com/maps/dir/?${new URLSearchParams(gObj).toString()}`;
    }

    const wParams = new URLSearchParams({ ll: `${dest.lat},${dest.lng}`, navigate: "yes" });
    const wWebUrl = `https://waze.com/ul?${wParams.toString()}`;

    if (isAndroid()) {
      const gStripped = gWebUrl.replace(/^https?:\/\//i, "");
      const gIntent = `intent://${gStripped}#Intent;scheme=https;action=android.intent.action.VIEW;package=com.google.android.apps.maps;end`;
      const wIntent = `intent://waze.com/ul?${wParams.toString()}#Intent;scheme=https;action=android.intent.action.VIEW;package=com.waze;S.browser_fallback_url=${encodeURIComponent(wWebUrl)};end`;
      return { google_maps: gIntent, waze: wIntent, use_blank: false };
    }
    return { google_maps: gWebUrl, waze: wWebUrl, use_blank: true };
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

  function buildRouteCameras(routeId, bust, demoMeta, cameraSpeeds) {
    const spMap = cameraSpeeds || {};
    return (ROUTE_CAMERAS[routeId] || []).map((c) => {
      const kmh = spMap[c.key] != null ? spMap[c.key] : null;
      if (demoMeta) {
        return { ...c, kmh, img_url: placeholderSvgDataUri(c.key, demoMeta[0], demoMeta[1]), alt_url: "" };
      }
      return {
        ...c,
        kmh,
        img_url: `https://tdcctv.data.one.gov.hk/${c.key}.JPG?t=${bust}`,
        alt_url: `https://tdcctv.data.one.gov.hk/image?key=${encodeURIComponent(c.key)}&t=${bust}`,
      };
    });
  }

  function buildSlowCameras(slowList, bust, demoMeta) {
    return (Array.isArray(slowList) ? slowList : []).map((c) => {
      if (demoMeta) {
        const col = c.cls === "bad" ? "#ef4444" : "#f59e0b";
        return { ...c, img_url: placeholderSvgDataUri(c.key, `${c.kmh} km/h`, col), alt_url: "" };
      }
      return {
        ...c,
        img_url: `https://tdcctv.data.one.gov.hk/${c.key}.JPG?t=${bust}`,
        alt_url: `https://tdcctv.data.one.gov.hk/image?key=${encodeURIComponent(c.key)}&t=${bust}`,
      };
    });
  }

  function escapeHtml(str) {
    return String(str || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function updateEndpointLabels() {
    const orig = (ORIGINS[prefs.originVariant] || ORIGINS.taishuha).name;
    if (prefs.direction === "yl_to_tw") {
      els.originLabel.textContent = orig;
      els.destLabel.textContent = DEST.name;
    } else {
      els.originLabel.textContent = DEST.name;
      els.destLabel.textContent = orig;
    }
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

  function showEscalationPopup(escalations, recommendedRoute) {
    // Foreground-only: never alert, chime, vibrate, or speak when the App is not actively open
    if (document.hidden || !escalations || escalations.length === 0) return;
    const hasRed = escalations.some((e) => e.toLevel === 2);
    els.escalationSheet.className = `alert-modal-sheet ${hasRed ? "" : "warn"}`;
    els.escalationBadge.textContent = hasRed ? "🚨 緊急路況惡化（升級紅燈）" : "⚠️ 路況轉慢提示（升級黃燈）";
    els.escalationTitle.textContent =
      escalations.length === 1
        ? `${escalations[0].routeName} ${escalations[0].fromText} ➔ ${escalations[0].toText}`
        : `偵測到 ${escalations.length} 條路線路況惡化！`;

    els.escalationList.innerHTML = escalations
      .map((e) => `<li><strong>${escapeHtml(e.routeName)}</strong>（${e.fromText} ➔ ${e.toText}）：${escapeHtml(e.reason)}</li>`)
      .join("");

    if (recommendedRoute && recommendedRoute.nav_links) {
      els.escalationNavBtn.style.display = "inline-block";
      els.escalationNavBtn.textContent = `🧭 改行 ${recommendedRoute.short_name}`;
      els.escalationNavBtn.href = recommendedRoute.nav_links.google_maps;
      if (recommendedRoute.nav_links.use_blank === false) {
        els.escalationNavBtn.removeAttribute("target");
        els.escalationNavBtn.removeAttribute("rel");
      } else {
        els.escalationNavBtn.target = "_blank";
        els.escalationNavBtn.rel = "noopener";
      }
    } else {
      els.escalationNavBtn.style.display = "none";
    }

    els.escalationModal.classList.add("open");

    // Vibrate on Android + audio chime + voice announcement
    try {
      if (navigator.vibrate) navigator.vibrate(hasRed ? [300, 120, 300, 120, 450] : [220, 100, 220]);
    } catch {}
    playAlertChime(hasRed);
    const spoken = `注意！${escalations.map((e) => `${e.routeShort}由${e.fromShort}轉為${e.toShort}`).join("，")}。${
      recommendedRoute ? `建議改行${recommendedRoute.short_name}。` : ""
    }`;
    speakCantonese(spoken);
  }

  function parseDurationSeconds(s) {
    const m = String(s || "").match(/^(\d+(?:\.\d+)?)s$/);
    return m ? Math.round(parseFloat(m[1])) : null;
  }

  async function fetchZeroKeyLiveFeed() {
    if (!window.location.protocol.startsWith("http")) {
      return { ok: false, incidents: [], route_speeds: {}, camera_speeds: {}, updated_at_display: "", speeds_ok: false };
    }
    try {
      const resp = await fetch(`./live-feed.json?t=${Date.now()}`, { cache: "no-store" });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const json = await resp.json();
      return {
        ok: true,
        incidents: Array.isArray(json.incidents) ? json.incidents : [],
        route_speeds: json.route_speeds && typeof json.route_speeds === "object" ? json.route_speeds : {},
        camera_speeds: json.camera_speeds && typeof json.camera_speeds === "object" ? json.camera_speeds : {},
        speeds_ok: !!json.speeds_ok,
        updated_at_display: json.updated_at_display || "",
      };
    } catch {
      return { ok: false, incidents: [], route_speeds: {}, camera_speeds: {}, updated_at_display: "", speeds_ok: false };
    }
  }

  function buildFreeLiveRoutes(origin, dest, hktDate, routeSpeeds) {
    return ROUTE_TEMPLATES.map((tpl) => {
      const wp = tpl.nav_waypoint ? tpl.nav_waypoint[prefs.direction] : "";
      const directUrl = tpl.gmaps_direct_url ? tpl.gmaps_direct_url[prefs.direction] : "";
      const sp = routeSpeeds && routeSpeeds[tpl.id] ? routeSpeeds[tpl.id][prefs.direction] : null;
      const liveMin = sp && sp.live_min ? sp.live_min : tpl.baseline_minutes;
      const extraMin = sp && sp.extra_min != null ? sp.extra_min : 0;
      return {
        id: tpl.id,
        name: tpl.name,
        short_name: tpl.short_name,
        duration_min: liveMin,
        static_duration_min: tpl.baseline_minutes,
        extra_min: extraMin,
        speed_info: sp || null,
        toll: calcRouteToll(tpl.id, hktDate),
        data_mode: sp ? "td_speed_detectors" : "baseline_estimate",
        nav_links: buildNavLinks(origin, dest, wp, directUrl),
      };
    });
  }

  function extractInteractionText(data) {
    if (typeof data?.output_text === "string" && data.output_text) return data.output_text;
    const steps = Array.isArray(data?.steps) ? data.steps : [];
    let out = "";
    for (let i = steps.length - 1; i >= 0; i--) {
      if (steps[i]?.type === "model_output") {
        out = (steps[i].content || []).filter((c) => c?.type === "text").map((c) => c.text || "").join("") + out;
      } else if (out) break;
    }
    return out;
  }

  function extractJsonBlock(text) {
    if (!text) return null;
    const fence = text.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
    const raw = fence ? fence[1] : (text.match(/(\{[\s\S]*\})/) || [])[1];
    try {
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  async function callGeminiLiveClient(routes, existingIncidents, hktDate, origin, dest) {
    const key = (prefs.geminiKey || "").trim();
    if (!key) return { decision: null, incidents: [] };
    const nowStr = `${hktDate.getFullYear()}-${String(hktDate.getMonth() + 1).padStart(2, "0")}-${String(hktDate.getDate()).padStart(2, "0")} ${formatHms(hktDate)} HKT`;
    try {
      const resp = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          model: "gemini-helium",
          system_instruction:
            `你係香港司機路況助手，針對「${origin.name} ➔ ${dest.name}」只輸出極簡純 JSON：` +
            `{"status":"green|yellow|red","status_label":"暢順照行|輕微擠塞|建議改道","headline":"20字內結論","recommended_route_id":"tolo|tailam_shingmun|tailam_taiporoad","accident_started_at":null,"accident_summary":"一句簡明摘要","tts_script":"40字內廣東話播報","incidents":[]}`,
          tools: [{ type: "google_search" }],
          store: false,
          input: `香港時間 ${nowStr}。事故：${JSON.stringify(existingIncidents.slice(0, 5))}。路線：${JSON.stringify(routes.map((r) => ({ id: r.id, min: r.duration_min, extra: r.extra_min, toll: r.toll.detail })))}`,
        }),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const parsed = extractJsonBlock(extractInteractionText(await resp.json()));
      if (!parsed) return { decision: null, incidents: [] };
      return { decision: parsed, incidents: Array.isArray(parsed.incidents) ? parsed.incidents : [] };
    } catch {
      return { decision: null, incidents: [] };
    }
  }

  function evaluateRouteHealth(r, incidents) {
    const extra = r.extra_min || 0;
    const routeIncs = (incidents || []).filter(
      (i) => !i.is_cleared && i.severity !== "low" && Array.isArray(i.corridors) && i.corridors.includes(r.id)
    );
    const hasSevere = routeIncs.some((i) => i.is_accident || i.severity === "high");
    const hasMinor = routeIncs.length > 0;
    const sp = r.speed_info;
    const level =
      hasSevere || extra >= 15 || (sp && sp.min_kmh <= 20)
        ? 2
        : hasMinor || extra >= 6 || (sp && sp.min_kmh <= 35)
        ? 1
        : 0;
    // Ranking score: real travel time + penalty for active crash/jam so smooth fastest route always rises to top
    const rankScore = r.duration_min + (level === 2 ? 25 : level === 1 ? 4 : 0);
    return { level, routeIncs, hasSevere, rankScore };
  }

  function ruleEngine(routes, incidents) {
    const evaluated = (routes || []).map((r) => ({ route: r, health: evaluateRouteHealth(r, incidents) }));
    evaluated.sort((a, b) => {
      if (a.health.rankScore !== b.health.rankScore) return a.health.rankScore - b.health.rankScore;
      if (a.route.duration_min !== b.route.duration_min) return a.route.duration_min - b.route.duration_min;
      return (a.route.toll?.total_hkd || 0) - (b.route.toll?.total_hkd || 0);
    });

    const best = evaluated[0];
    const second = evaluated[1];
    const bestR = best.route;
    const bestLevel = best.health.level;
    const crashedRoutes = evaluated.filter((e) => e.health.level === 2);
    const slowedRoutes = evaluated.filter((e) => e.health.level === 1);
    const diffMin = second ? Math.max(0, second.route.duration_min - bestR.duration_min) : 0;
    const tollText = bestR.toll?.total_hkd === 0 ? "免隧道費 $0" : bestR.toll?.label || "";

    let status = "green";
    let status_label = "最快推薦";
    let headline = `建議行${bestR.short_name}（約 ${bestR.duration_min} 分鐘）`;
    let summary = "";

    if (bestLevel === 0 && crashedRoutes.length === 0) {
      status = "green";
      status_label = "最快推薦";
      const fasterNote = diffMin > 0 && second ? `，比次選${second.route.short_name}快 ${diffMin} 分鐘` : "";
      summary = `現時最快捷、沿途無撞車報告（${tollText}${fasterNote}），下方即睇此路線實時車速及 CCTV。`;
    } else if (bestLevel === 0 && crashedRoutes.length > 0) {
      status = "red";
      status_label = "避開事故・最優路線";
      const badNames = crashedRoutes.map((e) => e.route.short_name).join("／");
      const firstBad = crashedRoutes[0].route;
      const savedVsBad = Math.max(0, firstBad.duration_min - bestR.duration_min);
      headline = `建議行${bestR.short_name}（約 ${bestR.duration_min} 分鐘）`;
      summary =
        savedVsBad > 0
          ? `此路線暢順無撞車（${tollText}），避開受阻嘅${badNames}，快約 ${savedVsBad} 分鐘。`
          : `此路線暢順無撞車（${tollText}），已避開有事故嘅${badNames}。`;
    } else if (bestLevel === 1) {
      status = "yellow";
      status_label = "相對最快・留意慢車";
      summary = `此路線約 ${bestR.duration_min} 分鐘為現時最快（${tollText}），但局部有慢車，請留意下方車速及 CCTV。`;
    } else {
      status = "red";
      status_label = "全線受阻・相對較快";
      summary = `多條路線受阻，相對以${bestR.short_name}較快（約 ${bestR.duration_min} 分鐘，${tollText}），出發前請先睇下方實時 CCTV。`;
    }

    const firstAlert =
      crashedRoutes[0]?.health.routeIncs[0] ||
      best.health.routeIncs[0] ||
      slowedRoutes[0]?.health.routeIncs[0] ||
      null;
    const accident_started_at = firstAlert?.time_display
      ? firstAlert.elapsed_minutes != null
        ? `${firstAlert.time_display}（約 ${firstAlert.elapsed_minutes} 分鐘前）`
        : firstAlert.time_display
      : null;

    const tts_script = `${headline}。${summary}`;

    return {
      status,
      status_label,
      headline,
      recommended_route_id: bestR.id,
      sorted_route_ids: evaluated.map((e) => e.route.id),
      accident_started_at,
      accident_summary: summary,
      tts_script,
    };
  }

  function buildDemoData(mode, hktDate, origin, dest) {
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
          highest_kmh: 92, highest_road: "粉嶺公路近粉嶺站",
          lowest_kmh: 16, lowest_road: "吐露港公路近香港科學園",
          slow_cameras: [
            { key: "TDS90001", label: "吐露港公路近凱悅酒店", kmh: 16, cls: "bad" },
            { key: "TDS90002", label: "吐露港公路近賽馬會馬房", kmh: 34, cls: "warn" },
          ],
          segments: [
            { label: "新田公路", kmh: 84 },
            { label: "粉嶺公路", kmh: 82 },
            { label: "吐露港公路", kmh: 16 },
            { label: "沙田大埔道", kmh: 68 },
          ],
        },
        tailam_shingmun: {
          avg_kmh: 78, min_kmh: 66, bottleneck_road: "城門隧道公路",
          highest_kmh: 94, highest_road: "青朗公路近錦上路站",
          lowest_kmh: 66, lowest_road: "象鼻山路近愉景新城",
          segments: [
            { label: "青朗／大欖", kmh: 86 },
            { label: "汀九／屯公", kmh: 74 },
            { label: "象鼻山路", kmh: 78 },
            { label: "城隧／大圍", kmh: 75 },
          ],
        },
        tailam_taiporoad: {
          avg_kmh: 74, min_kmh: 62, bottleneck_road: "呈祥道",
          highest_kmh: 94, highest_road: "青朗公路近錦上路站",
          lowest_kmh: 62, lowest_road: "呈祥道近清麗苑",
          segments: [
            { label: "青朗／大欖", kmh: 86 },
            { label: "汀九／屯公", kmh: 74 },
            { label: "荃灣路", kmh: 75 },
            { label: "呈祥道", kmh: 62 },
          ],
        },
        tmr_taiporoad: {
          avg_kmh: 74, min_kmh: 58, bottleneck_road: "屯門公路近深井",
          highest_kmh: 89, highest_road: "屯門公路近大欖",
          lowest_kmh: 58, lowest_road: "屯門公路近深井",
          segments: [
            { label: "元朗公路", kmh: 79 },
            { label: "屯門公路", kmh: 76 },
            { label: "荃灣路", kmh: 75 },
            { label: "呈祥道", kmh: 62 },
          ],
        },
      },
      busy: {
        tolo: {
          avg_kmh: 63, min_kmh: 32, bottleneck_road: "吐露港公路近馬料水",
          highest_kmh: 89, highest_road: "粉嶺公路近古洞",
          lowest_kmh: 32, lowest_road: "吐露港公路近馬料水",
          slow_cameras: [
            { key: "TDS90001", label: "吐露港公路近凱悅酒店", kmh: 32, cls: "warn" },
            { key: "AID90009", label: "大埔公路沙田段近瀝源邨", kmh: 44, cls: "warn" },
          ],
          segments: [
            { label: "新田公路", kmh: 82 },
            { label: "粉嶺公路", kmh: 80 },
            { label: "吐露港公路", kmh: 34 },
            { label: "沙田大埔道", kmh: 66 },
          ],
        },
        tailam_shingmun: {
          avg_kmh: 77, min_kmh: 66, bottleneck_road: "城門隧道公路",
          highest_kmh: 92, highest_road: "青朗公路近凹頭",
          lowest_kmh: 66, lowest_road: "屯門公路近汀九",
          segments: [
            { label: "青朗／大欖", kmh: 84 },
            { label: "汀九／屯公", kmh: 73 },
            { label: "象鼻山路", kmh: 77 },
            { label: "城隧／大圍", kmh: 74 },
          ],
        },
        tailam_taiporoad: {
          avg_kmh: 73, min_kmh: 61, bottleneck_road: "呈祥道",
          highest_kmh: 92, highest_road: "青朗公路近凹頭",
          lowest_kmh: 61, lowest_road: "呈祥道近中華電力",
          segments: [
            { label: "青朗／大欖", kmh: 84 },
            { label: "汀九／屯公", kmh: 73 },
            { label: "荃灣路", kmh: 74 },
            { label: "呈祥道", kmh: 61 },
          ],
        },
        tmr_taiporoad: {
          avg_kmh: 73, min_kmh: 58, bottleneck_road: "屯門公路近深井",
          highest_kmh: 88, highest_road: "元朗公路近唐人新村",
          lowest_kmh: 58, lowest_road: "屯門公路近深井",
          segments: [
            { label: "元朗公路", kmh: 78 },
            { label: "屯門公路", kmh: 75 },
            { label: "荃灣路", kmh: 74 },
            { label: "呈祥道", kmh: 61 },
          ],
        },
      },
      clear: {
        tolo: {
          avg_kmh: 84, min_kmh: 74, bottleneck_road: "大埔公路沙田段",
          highest_kmh: 98, highest_road: "粉嶺公路近粉嶺遊樂場",
          lowest_kmh: 68, lowest_road: "大埔公路沙田段近瀝源邨",
          segments: [
            { label: "新田公路", kmh: 84 },
            { label: "粉嶺公路", kmh: 88 },
            { label: "吐露港公路", kmh: 86 },
            { label: "沙田大埔道", kmh: 77 },
          ],
        },
        tailam_shingmun: {
          avg_kmh: 80, min_kmh: 70, bottleneck_road: "屯門公路近汀九",
          highest_kmh: 98, highest_road: "青朗公路近凹頭濾水廠",
          lowest_kmh: 66, lowest_road: "屯門公路近汀九",
          segments: [
            { label: "青朗／大欖", kmh: 90 },
            { label: "汀九／屯公", kmh: 73 },
            { label: "象鼻山路", kmh: 80 },
            { label: "城隧／大圍", kmh: 79 },
          ],
        },
        tailam_taiporoad: {
          avg_kmh: 78, min_kmh: 69, bottleneck_road: "呈祥道",
          highest_kmh: 98, highest_road: "青朗公路近凹頭濾水廠",
          lowest_kmh: 68, lowest_road: "呈祥道近清麗苑",
          segments: [
            { label: "青朗／大欖", kmh: 90 },
            { label: "汀九／屯公", kmh: 73 },
            { label: "荃灣路", kmh: 79 },
            { label: "呈祥道", kmh: 72 },
          ],
        },
        tmr_taiporoad: {
          avg_kmh: 77, min_kmh: 62, bottleneck_road: "屯門公路近深井",
          highest_kmh: 95, highest_road: "元朗公路近唐人新村路",
          lowest_kmh: 62, lowest_road: "屯門公路近汀九",
          segments: [
            { label: "元朗公路", kmh: 80 },
            { label: "屯門公路", kmh: 78 },
            { label: "荃灣路", kmh: 79 },
            { label: "呈祥道", kmh: 72 },
          ],
        },
      },
    }[mode];

    const routes = ROUTE_TEMPLATES.map((tpl) => {
      const [live, base] = times[tpl.id];
      const wp = tpl.nav_waypoint ? tpl.nav_waypoint[prefs.direction] : "";
      const directUrl = tpl.gmaps_direct_url ? tpl.gmaps_direct_url[prefs.direction] : "";
      return {
        id: tpl.id,
        name: tpl.name,
        short_name: tpl.short_name,
        duration_min: live,
        static_duration_min: base,
        extra_min: Math.max(0, live - base),
        speed_info: demoSpeeds[tpl.id],
        toll: calcRouteToll(tpl.id, hktDate),
        data_mode: "demo_simulation",
        nav_links: buildNavLinks(origin, dest, wp, directUrl),
        slow_cameras: buildSlowCameras(demoSpeeds[tpl.id].slow_cameras, 0, demoMeta),
        cameras: buildRouteCameras(tpl.id, 0, demoMeta, {
          SW113F: 72, BC101F: 84, BC102F: 82, FH104F: 85, FH706F: 88, ST701F: mode === "crash" ? 16 : mode === "busy" ? 34 : 80,
          AID90009: mode === "busy" ? 44 : 68, TDS90010: 75, ST112F: 70,
          TDS30006: 88, TDS30002: 86, AID03201: 90, TR105F: 74, TR101F: 72, AID09104: 78, AID09109: 75, AID09110: 76, AID09112: 74,
          TW120F: 79, AID05207: 75, AID07201: 70, K802F: 72,
          SW112F: 78, SW109F: 74, SW108F: 75, TDS91041: 68, TR706F: 76, TR119F: 80, TR116F: 75, TR107F: 74,
        }),
      };
    });

    const bound = prefs.direction === "yl_to_tw" ? "往九龍方向" : "往大埔／上水方向";
    const t16 = new Date(hktDate.getTime() - 16 * 60000);
    let incidents = [];
    if (mode === "crash") {
      incidents = [
        {
          source: "運輸署（模擬）",
          time_display: formatHm(t16),
          elapsed_minutes: 16,
          severity: "high",
          is_accident: true,
          is_cleared: false,
          corridors: ["tolo"],
          text: `吐露港公路（${bound}）近香港科學園撞車封快中線，龍尾已過元洲仔。`,
        },
      ];
    } else if (mode === "busy") {
      const t9 = new Date(hktDate.getTime() - 9 * 60000);
      incidents = [
        {
          source: "運輸署（模擬）",
          time_display: formatHm(t9),
          elapsed_minutes: 9,
          severity: "medium",
          is_accident: false,
          is_cleared: false,
          corridors: ["tolo"],
          text: `吐露港公路（${bound}）近馬料水壞車，慢線受阻車流較慢。`,
        },
      ];
    }

    return {
      is_demo: true,
      demo_label: { crash: "🔴 模擬吐露港撞車", busy: "🟡 模擬慢車壞車", clear: "🟢 模擬全線暢順" }[mode],
      checked_at_display: formatHm(hktDate),
      sync_display: "",
      routes,
      incidents,
      decision: ruleEngine(routes, incidents),
    };
  }

  function renderResult(data) {
    const d = data.decision;
    latestTtsScript = d.tts_script || "";

    els.lastCheckedText.innerHTML = data.is_demo
      ? "模擬模式"
      : prefs.autoMonitor
      ? `<span class="monitor-dot"></span>${data.checked_at_display} 更新 · <span id="countdownSpan">${monitorCountdown}s</span>`
      : `${data.checked_at_display} 更新`;

    if (data.is_demo) {
      els.demoActiveText.textContent = `測試中：${data.demo_label}`;
      els.demoActiveBar.classList.add("show");
    } else {
      els.demoActiveBar.classList.remove("show");
    }

    // Per-route traffic-light status (Red/Yellow/Green + Cantonese label, no "參考")
    const incidentsAll = data.incidents || [];
    function getRouteStatusBadge(r) {
      const extra = r.extra_min || 0;
      const routeIncs = incidentsAll
        .filter(
          (i) =>
            !i.is_cleared &&
            i.severity !== "low" &&
            Array.isArray(i.corridors) &&
            i.corridors.includes(r.id)
        )
        .sort((a, b) => {
          const rank = (x) => (x.severity === "high" ? 0 : x.is_accident ? 1 : 2);
          const diff = rank(a) - rank(b);
          if (diff !== 0) return diff;
          return (a.elapsed_minutes ?? 9999) - (b.elapsed_minutes ?? 9999);
        });
      const hasSevere = routeIncs.some((i) => i.is_accident || i.severity === "high");
      const hasMinor = routeIncs.length > 0;
      const sp = r.speed_info;
      const kmhTag = sp && sp.avg_kmh ? ` ${sp.avg_kmh}km/h` : "";

      if (hasSevere || extra >= 15 || (sp && sp.min_kmh <= 20)) {
        return {
          cls: "bad",
          text: extra > 0 ? `🔴 塞車 +${extra}分` : "🔴 撞車封線",
          incidents: routeIncs,
          extra_min: extra,
          speed_info: sp,
        };
      }
      if (hasMinor || extra >= 6 || (sp && sp.min_kmh <= 35)) {
        return {
          cls: "warn",
          text: extra > 0 ? `🟡 慢車 +${extra}分` : "🟡 輕微慢車",
          incidents: routeIncs,
          extra_min: extra,
          speed_info: sp,
        };
      }
      return {
        cls: "ok",
        text: "🟢 暢順",
        incidents: [],
        extra_min: 0,
        speed_info: sp,
      };
    }

    function buildEvidenceHtml(r, badge) {
      // ONLY display evidence bullet links when Yellow (warn) or Red (bad)
      if (badge.cls === "ok") return "";

      const bulletItems = [];

      // 1. Direct links for actual detected incidents on this route (highlight #1 primary trigger with ★)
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

      // If triggered by HK Transport Dept live speed detectors (no text incident yet), highlight that as ★ primary reason!
      if ((badge.incidents || []).length === 0 && badge.speed_info) {
        const sp = badge.speed_info;
        bulletItems.push(
          `<li class="evidence-primary-item"><span class="primary-star">★ 最主要觸發：</span>運輸署實時探測器偵測 <strong>${escapeHtml(sp.bottleneck_road || r.short_name)}</strong> 車速跌至 <strong>${sp.min_kmh} km/h</strong>（沿線平均 ${sp.avg_kmh} km/h，預計多 +${badge.extra_min} 分鐘；可能啱啱塞車或車多）。</li>`
        );
      } else if ((badge.incidents || []).length === 0 && badge.extra_min >= 6) {
        bulletItems.push(
          `<li class="evidence-primary-item"><span class="primary-star">★ 最主要觸發：</span>即時偵測此路線比平時慢 <strong>+${badge.extra_min} 分鐘</strong>。</li>`
        );
      }

      // 2. Relevant instant-check links for this affected route
      (ROUTE_VERIFY_LINKS[r.id] || []).forEach((lnk) => {
        bulletItems.push(
          `<li><span class="evidence-tag">[${escapeHtml(lnk.tag)}]</span><a class="evidence-link" href="${escapeHtml(lnk.url)}" target="_blank" rel="noopener">${escapeHtml(lnk.label)} ↗</a></li>`
        );
      });

      const title = badge.cls === "bad" ? "🚨 撞車／嚴重擠塞證據（★ 為最主要原因）：" : "⚠️ 慢車／受阻證據（★ 為最主要原因）：";
      return `
        <div class="route-evidence-block ${badge.cls}">
          <div class="route-evidence-title">${title}</div>
          <ul class="evidence-bullets">${bulletItems.join("")}</ul>
        </div>`;
    }

    function speedColorClass(kmh) {
      if (kmh == null) return "na";
      if (kmh <= 25) return "bad";
      if (kmh <= 48) return "warn";
      return "ok";
    }

    function shortenRoadSpot(name) {
      if (!name) return "";
      return String(name)
        .replace(/\s*-\s*[東西南北]行.*$/, "")
        .replace(/\(\d+\)\s*$/, "")
        .replace(/^大埔公路沙田段/, "沙田")
        .replace(/^大埔公路-沙田段/, "沙田")
        .replace(/^城門隧道公路/, "城隧")
        .replace(/^元朗公路/, "元公")
        .replace(/^屯門公路/, "屯公")
        .replace(/^青朗公路/, "青朗")
        .replace(/^新田公路/, "新田")
        .replace(/^粉嶺公路/, "粉嶺")
        .replace(/^吐露港公路/, "吐露港")
        .replace(/^象鼻山路/, "象鼻山")
        .trim();
    }

    function buildSpeedGridHtml(r) {
      const sp = r.speed_info;
      if (!sp || !Array.isArray(sp.segments) || sp.segments.length === 0) return "";
      const segs = prefs.direction === "tw_to_yl" ? [...sp.segments].reverse() : sp.segments;
      const segCells = segs
        .slice(0, 4)
        .map((s) => {
          const cls = speedColorClass(s.kmh);
          const val = s.kmh != null ? `${s.kmh}<span class="speed-unit">km/h</span>` : "--";
          return `<div class="speed-cell"><div class="speed-seg-label">${escapeHtml(s.label)}</div><div class="speed-seg-val ${cls}">${val}</div></div>`;
        })
        .join("");

      const validSegs = segs.filter((s) => s.kmh != null);
      const fallbackHi = validSegs.length ? validSegs.reduce((a, b) => (b.kmh > a.kmh ? b : a)) : null;
      const fallbackLo = validSegs.length ? validSegs.reduce((a, b) => (b.kmh < a.kmh ? b : a)) : null;

      const hiKmh = sp.highest_kmh != null ? sp.highest_kmh : fallbackHi ? fallbackHi.kmh : null;
      const hiRoad = shortenRoadSpot(sp.highest_road || (fallbackHi ? fallbackHi.label : ""));
      const loKmh = sp.lowest_kmh != null ? sp.lowest_kmh : sp.min_kmh != null ? sp.min_kmh : fallbackLo ? fallbackLo.kmh : null;
      const loRoad = shortenRoadSpot(sp.lowest_road || sp.bottleneck_road || (fallbackLo ? fallbackLo.label : ""));

      const hiCls = speedColorClass(hiKmh);
      const loCls = speedColorClass(loKmh);
      const hiVal = hiKmh != null ? `${hiKmh}<span class="speed-unit">km/h</span>` : "--";
      const loVal = loKmh != null ? `${loKmh}<span class="speed-unit">km/h</span>` : "--";

      const hiRow = `<div class="speed-cell ext hi" title="全程最高：${escapeHtml(sp.highest_road || hiRoad)}"><div class="speed-ext-left"><span class="speed-ext-tag">▲高</span><span class="speed-ext-road">${escapeHtml(hiRoad || "最高")}</span></div><div class="speed-seg-val ${hiCls}">${hiVal}</div></div>`;
      const loRow = `<div class="speed-cell ext lo ${loCls === "bad" ? "bad" : ""}" title="全程最低：${escapeHtml(sp.lowest_road || loRoad)}"><div class="speed-ext-left"><span class="speed-ext-tag">▼低</span><span class="speed-ext-road">${escapeHtml(loRoad || "最低")}</span></div><div class="speed-seg-val ${loCls}">${loVal}</div></div>`;

      return `<div class="speed-grid-tr">${segCells}${hiRow}${loRow}</div>`;
    }

    // Route cards: Top-left (title + toll + Google Maps), Top-right (ETA + traffic light + 2x2 3-segment & avg speeds)
    const levelMap = { ok: 0, warn: 1, bad: 2 };
    const levelLabel = { 0: "🟢 暢順", 1: "🟡 慢車", 2: "🔴 塞車/撞車" };
    const levelShort = { 0: "綠燈暢順", 1: "黃燈慢車", 2: "紅燈撞車塞車" };
    const newLevels = {};
    const escalations = [];

    // Sort route cards dynamically: shortest / recommended route ALWAYS appears first at the top!
    const orderIds = Array.isArray(d.sorted_route_ids) ? d.sorted_route_ids : [];
    const orderedRoutes = [...(data.routes || [])].sort((a, b) => {
      const ia = orderIds.indexOf(a.id);
      const ib = orderIds.indexOf(b.id);
      if (ia !== -1 && ib !== -1) return ia - ib;
      return a.duration_min - b.duration_min;
    });

    els.routesList.innerHTML = orderedRoutes
      .map((r, idx) => {
        const isRec = r.id === d.recommended_route_id;
        const badge = getRouteStatusBadge(r);
        const curLevel = levelMap[badge.cls] ?? 0;
        newLevels[r.id] = curLevel;

        // Detect any worsening transition: Green->Yellow (0->1), Green->Red (0->2), Yellow->Red (1->2)
        if (!data.is_demo && Object.prototype.hasOwnProperty.call(lastRouteLevels, r.id)) {
          const prevLevel = lastRouteLevels[r.id];
          if (curLevel > prevLevel) {
            const firstInc = (badge.incidents || [])[0];
            let reason = "偵測到車流轉慢或擠塞";
            if (firstInc) {
              reason = firstInc.text;
            } else if (badge.speed_info) {
              reason = `${badge.speed_info.bottleneck_road || r.short_name} 車速跌至 ${badge.speed_info.min_kmh} km/h（平均 ${badge.speed_info.avg_kmh} km/h）`;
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

        function renderCctvCardHtml(cam, isSlowRow) {
          const kmh = cam.kmh;
          const spCls = speedColorClass(kmh);
          const spDot = spCls === "bad" ? "🔴" : spCls === "warn" ? "🟡" : spCls === "ok" ? "🟢" : "";
          const speedText = kmh != null ? `${spDot} ${kmh} km/h` : "— 附近無測速";
          const displayLabel = isSlowRow ? shortenRoadSpot(cam.label) : cam.label;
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

        const evidenceHtml = buildEvidenceHtml(r, badge);

        return `
          <article class="route-card ${isRec ? "recommended" : ""}">
            <div class="route-card-top">
              <div class="route-left">
                <div class="route-name-wrap">
                  <span class="route-name">${escapeHtml(r.name)}</span>
                  ${isRec ? '<span class="rec-tag">★ 最快推薦</span>' : ""}
                </div>
                <span class="toll-chip">${escapeHtml(r.toll.label)}</span>
                <div class="nav-actions">
                  <a class="nav-link primary" href="${escapeHtml(r.nav_links.google_maps)}" ${r.nav_links.use_blank === false ? "" : 'target="_blank" rel="noopener"'}>🧭 Google Maps</a>
                </div>
              </div>
              <div class="route-right">
                <div class="eta-inline">
                  <span class="eta-min">${r.duration_min}</span><span class="eta-unit">分</span>
                  <span class="delay-pill ${badge.cls}">${badge.text}</span>
                </div>
                ${speedGridHtml}
              </div>
            </div>
            ${cctvHtml}
            ${evidenceHtml}
          </article>`;
      })
      .join("");

    // CCTV fallback + zoom modal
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

    // Minimal footer with version badge so user knows PWA is up-to-date
    els.footerMeta.textContent = data.sync_display
      ? `${APP_VERSION} · 運輸署／TG 同步 ${data.sync_display} · CCTV 每 2 分鐘更新`
      : `${APP_VERSION} · 運輸署實時 CCTV 每 2 分鐘更新 · 撳圖放大`;

    if (!data.is_demo) {
      lastRouteLevels = newLevels;
      if (escalations.length > 0) {
        const recRoute = (data.routes || []).find((r) => r.id === d.recommended_route_id) || null;
        showEscalationPopup(escalations, recRoute);
      }
    }

    if (!document.hidden && prefs.autoSpeak && latestTtsScript && escalations.length === 0) speakCantonese(latestTtsScript);
  }

  function setLoading(loading) {
    els.topRefreshBtn.classList.toggle("loading", loading);
    els.topRefreshBtn.textContent = loading ? "⏳ 更新中" : "🔄 更新";
  }

  async function runCheck() {
    if (isChecking) return;
    isChecking = true;
    monitorCountdown = AUTO_REFRESH_SECONDS;
    setLoading(true);
    try {
      const hktNow = getHktNow();
      const origInfo = ORIGINS[prefs.originVariant] || ORIGINS.taishuha;
      const origin = prefs.direction === "yl_to_tw" ? origInfo : DEST;
      const dest = prefs.direction === "yl_to_tw" ? DEST : origInfo;

      if (currentDemo) {
        renderResult(buildDemoData(currentDemo, hktNow, origin, dest));
        return;
      }

      const liveFeed = await fetchZeroKeyLiveFeed();
      const routes = buildFreeLiveRoutes(origin, dest, hktNow, liveFeed.route_speeds);

      const mergedIncidents = [...liveFeed.incidents];
      const bust = Date.now();
      const routesWithCams = routes.map((r) => ({
        ...r,
        slow_cameras: buildSlowCameras(r.speed_info && r.speed_info.slow_cameras, bust, null),
        cameras: buildRouteCameras(r.id, bust, null, liveFeed.camera_speeds),
      }));

      renderResult({
        is_demo: false,
        checked_at_display: formatHm(hktNow),
        sync_display: liveFeed.updated_at_display,
        routes: routesWithCams,
        incidents: mergedIncidents,
        decision: ruleEngine(routesWithCams, mergedIncidents),
      });
    } catch (err) {
      els.lastCheckedText.textContent = "⚠️ 連線失敗 · 請按更新";
      els.routesList.innerHTML = `<article class="route-card"><div class="route-name">⚠️ 暫時未能載入路況</div><p style="font-size:12px;color:#94a3b8;margin:6px 0 0;">請檢查網絡後按右上角「🔄 更新」（${escapeHtml(String(err))}）</p></article>`;
    } finally {
      isChecking = false;
      setLoading(false);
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
      if (monitorCountdown <= 0) {
        runCheck();
      }
    }, 1000);
  }

  // Refresh immediately when user returns to the open App tab/window
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && prefs.autoMonitor && !currentDemo) {
      runCheck();
    }
  });

  // Events
  els.topRefreshBtn.addEventListener("click", runCheck);
  if (els.speakBtn) els.speakBtn.addEventListener("click", () => latestTtsScript && speakCantonese(latestTtsScript));
  els.exitDemoBtn.addEventListener("click", () => {
    currentDemo = "";
    syncDemoButtons();
    runCheck();
  });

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
    els.originVariantSelect.value = prefs.originVariant;
    els.autoCheckToggle.checked = prefs.autoCheck;
    els.autoMonitorToggle.checked = prefs.autoMonitor;
    els.autoSpeakToggle.checked = prefs.autoSpeak;
    syncDemoButtons();
  }
  syncSettingsUI();

  els.openSettingsBtn.addEventListener("click", () => {
    syncSettingsUI();
    els.settingsModal.classList.add("open");
  });
  els.closeSettingsBtn.addEventListener("click", () => els.settingsModal.classList.remove("open"));
  els.settingsModal.addEventListener("click", (e) => e.target === els.settingsModal && els.settingsModal.classList.remove("open"));

  els.testAlertPopupBtn.addEventListener("click", () => {
    els.settingsModal.classList.remove("open");
    const origInfo = ORIGINS[prefs.originVariant] || ORIGINS.taishuha;
    const origin = prefs.direction === "yl_to_tw" ? origInfo : DEST;
    const dest = prefs.direction === "yl_to_tw" ? DEST : origInfo;
    const altTpl = ROUTE_TEMPLATES[1];
    const altRoute = {
      ...altTpl,
      nav_links: buildNavLinks(origin, dest, altTpl.nav_waypoint[prefs.direction], altTpl.gmaps_direct_url[prefs.direction]),
    };
    showEscalationPopup(
      [
        {
          routeId: "tolo",
          routeName: "吐露港公路",
          routeShort: "吐露港公路",
          fromLevel: 0,
          toLevel: 2,
          fromText: "🟢 暢順",
          toText: "🔴 塞車/撞車",
          fromShort: "綠燈暢順",
          toShort: "紅燈撞車塞車",
          reason: "（模擬警報）吐露港公路近香港科學園撞車封快中線，車速急跌至 16 km/h。",
        },
      ],
      altRoute
    );
  });

  els.closeEscalationBtn.addEventListener("click", () => els.escalationModal.classList.remove("open"));
  els.escalationModal.addEventListener("click", (e) => e.target === els.escalationModal && els.escalationModal.classList.remove("open"));

  els.saveSettingsBtn.addEventListener("click", () => {
    prefs.originVariant = els.originVariantSelect.value;
    prefs.autoCheck = els.autoCheckToggle.checked;
    prefs.autoMonitor = els.autoMonitorToggle.checked;
    prefs.autoSpeak = els.autoSpeakToggle.checked;
    savePrefs(prefs);
    updateEndpointLabels();
    els.settingsModal.classList.remove("open");
    startAutoMonitor();
    runCheck();
  });

  els.closeCctvBtn.addEventListener("click", () => els.cctvModal.classList.remove("open"));
  els.cctvModal.addEventListener("click", (e) => e.target === els.cctvModal && els.cctvModal.classList.remove("open"));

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

  let swReg = null;
  if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
    navigator.serviceWorker
      .register("./sw.js")
      .then((reg) => {
        swReg = reg;
        reg.update().catch(() => {});
      })
      .catch(() => {});
    // Auto-reload once when a newer PWA version activates
    let reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!reloaded) {
        reloaded = true;
        window.location.reload();
      }
    });
  }

  // Also check for new PWA version whenever user taps top Refresh button
  els.topRefreshBtn.addEventListener("click", () => {
    if (swReg) swReg.update().catch(() => {});
  });

  updateEndpointLabels();
  startAutoMonitor();
  if (prefs.autoCheck || params.get("autocheck") === "1") runCheck();
})();
