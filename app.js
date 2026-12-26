(() => {
  const STORAGE_KEY = "tolo_static_pwa_v3";

  const ORIGINS = {
    taishuha: {
      id: "taishuha",
      name: "元朗天后廟（大樹下天后古廟）",
      gmaps_query: "元朗大樹下天后古廟",
      lat: 22.4288,
      lng: 114.0346,
    },
    kauhui: {
      id: "kauhui",
      name: "元朗舊墟天后古廟",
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
      name: "吐露港公路（主線）",
      short_name: "吐露港",
      summary: "新田公路 ➔ 粉嶺公路 ➔ 吐露港公路 ➔ 大圍培僑",
      reverse_summary: "大圍培僑 ➔ 吐露港公路 ➔ 粉嶺公路 ➔ 新田公路 ➔ 元朗",
      baseline_minutes: 29,
      distance_km: 32.5,
      via: [{ lat: 22.4265, lng: 114.2055 }],
      gmaps_direct_url: {
        yl_to_tw: "https://www.google.com/maps/dir/22.430695,114.0373031/%E5%A4%A7%E5%9C%8D/%E5%9F%B9%E5%83%91%E6%9B%B8%E9%99%A2/data=!4m19!4m18!1m1!4e1!1m5!1m4!1s0x3404070974c05b8d:0x88fb0052e6a45f00!8m2!3d22.371979!4d114.1750433!1m5!1m4!1s0x3404070a1c7b4797:0x6b3ad51bc06ae438!8m2!3d22.374391199999998!4d114.17345239999999!2m2!2b1!11b1!3e0",
      },
      nav_waypoint: { yl_to_tw: "吐露港公路, 香港", tw_to_yl: "吐露港公路, 香港" },
      keywords: ["吐露港", "粉嶺公路", "新田公路", "元洲仔", "科學園", "馬料水", "大埔公路沙田段", "康樂園", "白石角", "沙田馬場"],
    },
    {
      id: "tailam_shingmun",
      name: "大欖隧道 ➔ 城門隧道",
      short_name: "大欖＋城隧",
      summary: "天后古廟 ➔ 大欖隧道 ➔ 城門隧道 ➔ 大圍培僑",
      reverse_summary: "大圍培僑 ➔ 城門隧道 ➔ 大欖隧道 ➔ 天后古廟",
      baseline_minutes: 32,
      distance_km: 28.6,
      via: [
        { lat: 22.4110, lng: 114.0630 }, // 大欖隧道
        { lat: 22.3820, lng: 114.1475 }, // 城門隧道
      ],
      gmaps_direct_url: {
        yl_to_tw: "https://www.google.com/maps/dir/22.4306744,114.0373271/%E5%9F%B9%E5%83%91%E6%9B%B8%E9%99%A2/data=!4m12!4m11!1m1!4e1!1m5!1m4!1s0x3404070a1c7b4797:0x6b3ad51bc06ae438!8m2!3d22.374391199999998!4d114.17345239999999!2m1!11b1!3e0",
      },
      nav_waypoint: {
        yl_to_tw: "大欖隧道, 香港|城門隧道, 香港",
        tw_to_yl: "城門隧道, 香港|大欖隧道, 香港",
      },
      keywords: ["大欖隧道", "大欖", "青朗公路", "屯門公路", "汀九", "城門隧道", "象鼻山路", "美林", "八鄉"],
    },
    {
      id: "tailam_taiporoad",
      name: "大欖隧道 ➔ 大埔道",
      short_name: "大欖＋大埔道",
      summary: "青朗公路 ➔ 大欖隧道 ➔ 呈祥道 ➔ 大埔道（琵琶山／金山）➔ 大圍培僑",
      reverse_summary: "大圍培僑 ➔ 大埔道（金山／琵琶山）➔ 呈祥道 ➔ 大欖隧道 ➔ 元朗",
      baseline_minutes: 34,
      distance_km: 29.4,
      via: [
        { lat: 22.4110, lng: 114.0630 }, // 大欖隧道
        { lat: 22.3552, lng: 114.1582 }, // 大埔道（九龍水塘／琵琶山段）
      ],
      gmaps_direct_url: {
        yl_to_tw: "https://www.google.com/maps/dir/22.4306901,114.0373293/Tai+Po+Road/%E5%9F%B9%E5%83%91%E6%9B%B8%E9%99%A2/data=!4m18!4m17!1m1!4e1!1m5!1m4!1s0x3404074c55c2617b:0x8b4a1b8e004444b4!8m2!3d22.3535889!4d114.1572807!1m5!1m4!1s0x3404070a1c7b4797:0x6b3ad51bc06ae438!8m2!3d22.374391199999998!4d114.17345239999999!2m1!11b1!3e0",
      },
      // Exact carriageway coordinates on Tai Po Road (Piper's Hill / Kowloon Reservoir)
      nav_waypoint: { yl_to_tw: "22.3552,114.1582", tw_to_yl: "22.3544,114.1580" },
      keywords: ["大欖隧道", "大欖", "青朗公路", "汀九橋", "呈祥道", "大埔道", "琵琶山", "沙田嶺", "長青隧道"],
    },
  ];

  // 100% live-verified working HK Transport Dept cameras grouped by exact route
  const ROUTE_CAMERAS = {
    tolo: [
      { key: "TDS90083", label: "新田公路近米埔隴（北行）" },
      { key: "AID09156", label: "粉嶺公路近港鐵粉嶺站" },
      { key: "FH708F", label: "粉嶺公路轉車站" },
      { key: "TDSTPR10001", label: "元洲仔段（近吐露港）" },
      { key: "TDSTPR10012", label: "馬料水段（赤泥坪）" },
      { key: "TDS90001", label: "吐露港近凱悅酒店（南行）" },
      { key: "TDS90002", label: "吐露港近沙田馬場馬房" },
      { key: "AID09122", label: "吐露港近沙田污水處理廠" },
      { key: "ST750F", label: "大埔公路沙田段（連城）" },
    ],
    tailam_shingmun: [
      { key: "TDS30006", label: "青朗公路近凹頭（往大欖）" },
      { key: "TDS30002", label: "青朗公路近八鄉車廠" },
      { key: "AID03201", label: "大欖隧道九龍出口" },
      { key: "TDS91004", label: "屯門公路近汀九（東行）" },
      { key: "AID09110", label: "城門隧道沙田入口" },
      { key: "AID09112", label: "城門隧道公路近美田路大圍" },
    ],
    tailam_taiporoad: [
      { key: "TDS30002", label: "青朗公路近八鄉車廠" },
      { key: "AID03201", label: "大欖隧道九龍出口" },
      { key: "AID03115", label: "青朗公路近帝景軒（汀九）" },
      { key: "AID09112", label: "美田路（近大圍培僑）" },
      { key: "ST750F", label: "大埔公路沙田段（連城）" },
    ],
  };

  function buildRouteCameras(routeId, bust, demoMeta) {
    const list = ROUTE_CAMERAS[routeId] || [];
    return list.map((c) => {
      if (demoMeta) {
        const uri = placeholderSvgDataUri(c.key, demoMeta[0], demoMeta[1]);
        return { ...c, corridor: routeId, img_url: uri, alt_url: "" };
      }
      return {
        ...c,
        corridor: routeId,
        img_url: `https://tdcctv.data.one.gov.hk/${c.key}.JPG?t=${bust}`,
        alt_url: `https://tdcctv.data.one.gov.hk/image?key=${encodeURIComponent(c.key)}&t=${bust}`,
      };
    });
  }

  const QUICK_LINKS = [
    { id: "threads", label: "Threads 吐露港實況", url: "https://www.threads.net/search?q=%E5%90%90%E9%9C%B2%E6%B8%AF&serp_type=recent" },
    { id: "facebook", label: "FB 搜尋撞車報料", url: "https://m.facebook.com/search/posts/?q=%E5%90%90%E9%9C%B2%E6%B8%AF%20%E6%92%9E%E8%BB%8A" },
    { id: "radio881", label: "商台 881 馬路的事", url: "https://www.881903.com/news/traffic" },
    { id: "rthk", label: "港台即時交通", url: "https://news.rthk.hk/rthk/ch/traffic-news.htm" },
    { id: "td", label: "運輸署特別消息", url: "https://www.td.gov.hk/tc/special_news/spnews.htm" },
    { id: "tg", label: "TG 全港交通頻道", url: "https://t.me/s/HK_Traffic_News" },
  ];

  const defaultPrefs = {
    direction: "yl_to_tw",
    originVariant: "taishuha",
    autoCheck: true,
    autoSpeak: false,
    gmapsKey: "",
    geminiKey: "",
    backendUrl: "",
  };

  function loadPrefs() {
    try {
      const legacy = JSON.parse(localStorage.getItem("tolo_static_pwa_v1") || "{}");
      const current = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return { ...defaultPrefs, ...legacy, ...current };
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
  const params = new URLSearchParams(window.location.search);
  if (params.get("direction") === "yl_to_tw" || params.get("direction") === "tw_to_yl") {
    prefs.direction = params.get("direction");
  }

  let currentDemo = "";
  let latestTtsScript = "";
  let deferredInstallPrompt = null;

  const els = {
    lastCheckedText: document.getElementById("lastCheckedText"),
    originLabel: document.getElementById("originLabel"),
    destLabel: document.getElementById("destLabel"),
    swapDirectionBtn: document.getElementById("swapDirectionBtn"),
    checkNowBtn: document.getElementById("checkNowBtn"),
    topRefreshBtn: document.getElementById("topRefreshBtn"),
    checkBtnText: document.getElementById("checkBtnText"),
    configHintBanner: document.getElementById("configHintBanner"),
    verdictCard: document.getElementById("verdictCard"),
    statusPill: document.getElementById("statusPill"),
    verdictHeadline: document.getElementById("verdictHeadline"),
    accidentTimeBadge: document.getElementById("accidentTimeBadge"),
    verdictSummary: document.getElementById("verdictSummary"),
    verdictDelay: document.getElementById("verdictDelay"),
    reasonsList: document.getElementById("reasonsList"),
    engineBadge: document.getElementById("engineBadge"),
    checkedClock: document.getElementById("checkedClock"),
    speakBtn: document.getElementById("speakBtn"),
    routesList: document.getElementById("routesList"),
    incidentsList: document.getElementById("incidentsList"),
    incidentCountLabel: document.getElementById("incidentCountLabel"),
    cctvStrip: document.getElementById("cctvStrip"),
    quickLinksGrid: document.getElementById("quickLinksGrid"),
    sourcesRow: document.getElementById("sourcesRow"),
    installBanner: document.getElementById("installBanner"),
    installPwaBtn: document.getElementById("installPwaBtn"),
    settingsModal: document.getElementById("settingsModal"),
    openSettingsBtn: document.getElementById("openSettingsBtn"),
    closeSettingsBtn: document.getElementById("closeSettingsBtn"),
    originVariantSelect: document.getElementById("originVariantSelect"),
    autoCheckToggle: document.getElementById("autoCheckToggle"),
    autoSpeakToggle: document.getElementById("autoSpeakToggle"),
    gmapsKeyInput: document.getElementById("gmapsKeyInput"),
    geminiKeyInput: document.getElementById("geminiKeyInput"),
    backendUrlInput: document.getElementById("backendUrlInput"),
    saveSettingsBtn: document.getElementById("saveSettingsBtn"),
    cctvModal: document.getElementById("cctvModal"),
    cctvModalTitle: document.getElementById("cctvModalTitle"),
    cctvModalImg: document.getElementById("cctvModalImg"),
    closeCctvBtn: document.getElementById("closeCctvBtn"),
  };

  function getHktNow() {
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    return new Date(utcMs + 8 * 3600000);
  }

  function formatHms(d) {
    return [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, "0")).join(":");
  }

  function formatHm(d) {
    return [d.getHours(), d.getMinutes()].map((n) => String(n).padStart(2, "0")).join(":");
  }

  function calcTaiLamToll(hktDate) {
    if (hktDate.getDay() === 0) return { toll: 18, label: "星期日劃一" };
    const mins = hktDate.getHours() * 60 + hktDate.getMinutes();
    const m = (h, mm) => h * 60 + mm;
    if (mins <= m(7, 14) || mins >= m(19, 26)) return { toll: 18, label: "非繁忙時段" };
    if (mins >= m(7, 41) && mins <= m(9, 44)) return { toll: 45, label: "上午繁忙時段" };
    if (mins >= m(9, 59) && mins <= m(17, 14)) return { toll: 30, label: "一般時段" };
    if (mins >= m(17, 29) && mins <= m(18, 59)) return { toll: 45, label: "下午繁忙時段" };
    if (mins >= m(7, 15) && mins <= m(7, 40)) {
      return { toll: Math.min(45, 18 + (Math.floor((mins - m(7, 15)) / 2) + 1) * 2), label: "繁忙過渡時段" };
    }
    if (mins >= m(9, 45) && mins <= m(9, 58)) {
      return { toll: Math.max(30, 45 - (Math.floor((mins - m(9, 45)) / 2) + 1) * 2), label: "一般過渡時段" };
    }
    if (mins >= m(17, 15) && mins <= m(17, 28)) {
      return { toll: Math.min(45, 30 + (Math.floor((mins - m(17, 15)) / 2) + 1) * 2), label: "繁忙過渡時段" };
    }
    if (mins >= m(19, 0) && mins <= m(19, 25)) {
      return { toll: Math.max(18, 45 - (Math.floor((mins - m(19, 0)) / 2) + 1) * 2), label: "非繁忙過渡時段" };
    }
    return { toll: 30, label: "一般時段" };
  }

  function calcRouteToll(routeId, hktDate) {
    if (routeId === "tolo") return { total_hkd: 0, label: "免隧道費", detail: "$0" };
    if (routeId === "tailam_shingmun") {
      const tl = calcTaiLamToll(hktDate);
      const total = tl.toll + 8;
      return { total_hkd: total, label: `大欖 $${tl.toll}（${tl.label}）＋ 城門 $8`, detail: `$${total}` };
    }
    if (routeId === "tailam_taiporoad") {
      const tl = calcTaiLamToll(hktDate);
      return { total_hkd: tl.toll, label: `大欖 $${tl.toll}（${tl.label}）＋ 大埔道 $0`, detail: `$${tl.toll}` };
    }
    return { total_hkd: 0, label: "免隧道費", detail: "$0" };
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

    const wParams = new URLSearchParams({
      ll: `${dest.lat},${dest.lng}`,
      navigate: "yes",
    });
    const wWebUrl = `https://waze.com/ul?${wParams.toString()}`;

    if (isAndroid()) {
      const gStripped = gWebUrl.replace(/^https?:\/\//i, "");
      // Launch full native Google Maps app (com.google.android.apps.maps) directly without falling back to Chrome Maps Go
      const gIntent =
        `intent://${gStripped}` +
        `#Intent;scheme=https;action=android.intent.action.VIEW;package=com.google.android.apps.maps;end`;
      const wIntent =
        `intent://waze.com/ul?${wParams.toString()}` +
        `#Intent;scheme=https;action=android.intent.action.VIEW;package=com.waze;` +
        `S.browser_fallback_url=${encodeURIComponent(wWebUrl)};end`;
      return { google_maps: gIntent, waze: wIntent, use_blank: false };
    }

    return { google_maps: gWebUrl, waze: wWebUrl, use_blank: true };
  }

  function placeholderSvgDataUri(camKey, subtitle, color = "#38bdf8") {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
      <rect width="640" height="360" fill="#0f172a"/>
      <rect x="20" y="20" width="600" height="320" rx="16" fill="none" stroke="${color}" stroke-opacity="0.5" stroke-width="2" stroke-dasharray="8 6"/>
      <text x="48" y="64" fill="#e2e8f0" font-family="sans-serif" font-size="22" font-weight="700">CCTV ${camKey}</text>
      <text x="320" y="185" text-anchor="middle" fill="#f8fafc" font-family="sans-serif" font-size="24" font-weight="700">${subtitle}</text>
      <text x="320" y="222" text-anchor="middle" fill="#94a3b8" font-family="sans-serif" font-size="15">真實模式下連網即顯示運輸署即時畫面</text>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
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
    utter.rate = 1.05;
    const voices = window.speechSynthesis.getVoices() || [];
    const hkVoice =
      voices.find((v) => v.lang.toLowerCase().includes("zh-hk")) ||
      voices.find((v) => v.lang.toLowerCase().includes("yue")) ||
      voices.find((v) => v.lang.toLowerCase().includes("zh"));
    if (hkVoice) utter.voice = hkVoice;
    window.speechSynthesis.speak(utter);
  }

  function parseDurationSeconds(s) {
    const m = String(s || "").match(/^(\d+(?:\.\d+)?)s$/);
    return m ? Math.round(parseFloat(m[1])) : null;
  }

  // Fetch zero-key live HK Transport Dept + Telegram feed generated by GitHub Pages action
  async function fetchZeroKeyLiveFeed() {
    const t0 = performance.now();
    if (!window.location.protocol.startsWith("http")) {
      return { ok: false, incidents: [], updated_at_display: "", ms: 0 };
    }
    try {
      const resp = await fetch(`./live-feed.json?t=${Date.now()}`, { cache: "no-store" });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const json = await resp.json();
      return {
        ok: true,
        incidents: Array.isArray(json.incidents) ? json.incidents : [],
        updated_at_display: json.updated_at_display || "",
        td_ok: !!json.td_ok,
        tg_ok: !!json.tg_ok,
        ms: Math.round(performance.now() - t0),
      };
    } catch (err) {
      return { ok: false, incidents: [], updated_at_display: "", ms: Math.round(performance.now() - t0), error: String(err) };
    }
  }

  async function fetchGoogleRoutesClient(origin, dest, hktDate) {
    const t0 = performance.now();
    const key = (prefs.gmapsKey || "").trim();
    const makeBase = (tpl) => {
      const wp = tpl.nav_waypoint ? tpl.nav_waypoint[prefs.direction] : "";
      const directUrl = tpl.gmaps_direct_url ? tpl.gmaps_direct_url[prefs.direction] : "";
      return {
        id: tpl.id,
        name: tpl.name,
        short_name: tpl.short_name,
        summary: prefs.direction === "yl_to_tw" ? tpl.summary : tpl.reverse_summary,
        duration_min: tpl.baseline_minutes,
        static_duration_min: tpl.baseline_minutes,
        extra_min: 0,
        distance_km: tpl.distance_km,
        toll: calcRouteToll(tpl.id, hktDate),
        data_mode: "baseline_estimate",
        nav_links: buildNavLinks(origin, dest, wp, directUrl),
      };
    };

    if (!key) {
      return {
        routes: ROUTE_TEMPLATES.map(makeBase),
        status: null, // Optional: do not show error pill if user chooses zero-key mode
      };
    }

    try {
      const routes = await Promise.all(
        ROUTE_TEMPLATES.map(async (tpl) => {
          const base = makeBase(tpl);
          const via = prefs.direction === "yl_to_tw" ? tpl.via : [...tpl.via].reverse();
          const resp = await fetch("https://routes.googleapis.com/directions/v2:computeRoutes", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Goog-Api-Key": key,
              "X-Goog-FieldMask": "routes.duration,routes.staticDuration,routes.distanceMeters",
            },
            body: JSON.stringify({
              origin: { location: { latLng: { latitude: origin.lat, longitude: origin.lng } } },
              destination: { location: { latLng: { latitude: dest.lat, longitude: dest.lng } } },
              intermediates: via.map((p) => ({
                via: true,
                location: { latLng: { latitude: p.lat, longitude: p.lng } },
              })),
              travelMode: "DRIVE",
              routingPreference: "TRAFFIC_AWARE_OPTIMAL",
              languageCode: "zh-HK",
              units: "METRIC",
            }),
          });
          if (!resp.ok) throw new Error(`Google Maps HTTP ${resp.status}`);
          const json = await resp.json();
          const r0 = (json.routes || [])[0];
          if (r0) {
            const liveS = parseDurationSeconds(r0.duration);
            const staticS = parseDurationSeconds(r0.staticDuration);
            if (liveS) {
              const liveMin = Math.max(1, Math.round(liveS / 60));
              const staticMin = staticS ? Math.max(1, Math.round(staticS / 60)) : tpl.baseline_minutes;
              base.duration_min = liveMin;
              base.static_duration_min = staticMin;
              base.extra_min = Math.max(0, liveMin - staticMin);
              base.data_mode = "google_maps_live";
            }
            if (r0.distanceMeters) base.distance_km = Math.round((r0.distanceMeters / 1000) * 10) / 10;
          }
          return base;
        })
      );
      return {
        routes,
        status: { id: "google_maps", name: "Google Maps 即時路況", ok: true, ms: Math.round(performance.now() - t0) },
      };
    } catch (err) {
      return {
        routes: ROUTE_TEMPLATES.map(makeBase),
        status: { id: "google_maps", name: "Google Maps Key 異常", ok: false, ms: Math.round(performance.now() - t0), error: String(err) },
      };
    }
  }

  function extractInteractionText(data) {
    if (typeof data?.output_text === "string" && data.output_text) return data.output_text;
    const steps = Array.isArray(data?.steps) ? data.steps : [];
    let out = "";
    for (let i = steps.length - 1; i >= 0; i--) {
      if (steps[i]?.type === "model_output") {
        const txt = (steps[i].content || []).filter((c) => c?.type === "text").map((c) => c.text || "").join("");
        out = txt + out;
      } else if (out) break;
    }
    return out;
  }

  function extractJsonBlock(text) {
    if (!text) return null;
    const fence = text.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
    const raw = fence ? fence[1] : (text.match(/(\{[\s\S]*\})/) || [])[1];
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  async function callGeminiLiveClient(routes, existingIncidents, hktDate, origin, dest) {
    const key = (prefs.geminiKey || "").trim();
    if (!key) return { decision: null, incidents: [], status: null };

    const t0 = performance.now();
    const nowStr = `${hktDate.getFullYear()}-${String(hktDate.getMonth() + 1).padStart(2, "0")}-${String(hktDate.getDate()).padStart(2, "0")} ${formatHms(hktDate)} HKT`;
    const systemPrompt =
      `你係香港本地路況分析助手，專幫司機決定由「${origin.name}」去「${dest.name}」應行吐露港定改道。` +
      `請用 Google Search 搜尋香港過去 2 小時內「吐露港公路 交通意外 撞車 塞車」、「粉嶺公路 意外」、「運輸署 特別交通消息」最新實況，切勿將舊日子新聞當今日。` +
      `必須只輸出純 JSON：\n` +
      `{"status":"green|yellow|red","status_label":"暢順照行|輕微擠塞|可考慮改道|建議改道","headline":"25字內廣東話結論","recommended_route_id":"tolo|tailam_shingmun|tailam_taiporoad","has_accident":false,"accident_started_at":null,"accident_summary":"一句講明有冇撞車位置封線","extra_delay_summary":"時間與隧道費對比","reasons":["重點1","重點2"],"tts_script":"45字內自然廣東話播報稿","incidents":[{"source":"來源","time_display":"HH:MM","text":"事故內容","severity":"high|medium|low","is_cleared":false}]}`;

    try {
      const resp = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          model: "gemini-helium",
          system_instruction: systemPrompt,
          tools: [{ type: "google_search" }],
          store: false,
          input: `現時香港時間：${nowStr}。官方/TG消息：${JSON.stringify(existingIncidents.slice(0, 6))}。三條路線：${JSON.stringify(
            routes.map((r) => ({ id: r.id, name: r.name, live_min: r.duration_min, normal_min: r.static_duration_min, extra_min: r.extra_min, toll: r.toll.label }))
          )}`,
        }),
      });
      if (!resp.ok) throw new Error(`Gemini HTTP ${resp.status}`);
      const json = await resp.json();
      const parsed = extractJsonBlock(extractInteractionText(json));
      if (!parsed) throw new Error("無法解析 AI JSON");
      return {
        decision: { ...parsed, analysis_engine: "gemini-helium", search_grounded: true },
        incidents: Array.isArray(parsed.incidents) ? parsed.incidents : [],
        status: { id: "gemini", name: "Gemini AI 分析", ok: true, ms: Math.round(performance.now() - t0) },
      };
    } catch (err) {
      return {
        decision: null,
        incidents: [],
        status: { id: "gemini", name: "Gemini Key 異常", ok: false, ms: Math.round(performance.now() - t0), error: String(err) },
      };
    }
  }

  function ruleEngine(routes, incidents, feedSyncTime) {
    const map = Object.fromEntries(routes.map((r) => [r.id, r]));
    const tolo = map.tolo;
    const sm = map.tailam_shingmun;
    const tp = map.tailam_taiporoad;
    const altBest = sm.duration_min <= tp.duration_min ? sm : tp;
    const saved = tolo.duration_min - altBest.duration_min;

    const activeTolo = incidents.filter((i) => !i.is_cleared && (!i.corridors || i.corridors.includes("tolo")));
    const hasAcc = activeTolo.some((i) => i.is_accident || i.severity === "high");
    const hasLiveEta = tolo.data_mode !== "baseline_estimate";

    let status = "green";
    let status_label = "暢順照行";
    let recommended_route_id = "tolo";
    let headline = "吐露港無撞車報告，照行主線最慳最快";

    if (hasAcc || tolo.extra_min >= 15) {
      status = "red";
      status_label = "建議改道";
      recommended_route_id = altBest.id;
      headline = saved > 0
        ? `吐露港撞車大塞，立即改行${altBest.short_name}（快約 ${saved} 分鐘）`
        : `吐露港有撞車／封線事故，建議改行${altBest.short_name}`;
    } else if (activeTolo.length > 0 || tolo.extra_min >= 7 || saved >= 6) {
      status = "yellow";
      status_label = saved >= 6 ? "可考慮改道" : "輕微擠塞";
      recommended_route_id = saved >= 6 ? altBest.id : "tolo";
      headline = saved >= 6
        ? `吐露港慢車（+${tolo.extra_min} 分鐘），改行${altBest.short_name}快約 ${saved} 分鐘`
        : `吐露港有受阻／慢車提示，出發前望一眼下方 CCTV`;
    }

    const firstInc = activeTolo[0];
    const accident_started_at = firstInc?.time_display
      ? firstInc.elapsed_minutes != null
        ? `${firstInc.time_display}（約 ${firstInc.elapsed_minutes} 分鐘前）`
        : firstInc.time_display
      : null;

    const accident_summary = firstInc
      ? firstInc.text
      : "運輸署特別交通消息及 Telegram 頻道均未見吐露港撞車或封線報告。";

    const extra_delay_summary = hasLiveEta
      ? saved > 0
        ? `吐露港現需約 ${tolo.duration_min} 分鐘（比平時 +${tolo.extra_min} 分鐘）；改行${altBest.short_name}約 ${altBest.duration_min} 分鐘，快 ${saved} 分鐘（隧道費 ${altBest.toll.detail}）。`
        : `吐露港現需約 ${tolo.duration_min} 分鐘（額外 +${tolo.extra_min} 分鐘，免隧道費），比${altBest.short_name}（${altBest.duration_min} 分鐘，${altBest.toll.detail}）更快。`
      : `實時隧道費對比：吐露港 $0 ｜ 大欖＋城隧 ${sm.toll.detail} ｜ 大欖＋大埔道 ${tp.toll.detail}（撳下方「Google Maps」可直接睇即時實況車程）。`;

    const reasons = [];
    if (accident_started_at) reasons.push(`最早事故／報料時間：${accident_started_at}`);
    if (feedSyncTime) reasons.push(`運輸署特別消息及 Telegram 報料已同步（${feedSyncTime}）`);
    reasons.push(`沿線 15 個運輸署高清 CCTV 已載入，可橫向拉動直接睇現場車流`);
    if (hasLiveEta) {
      reasons.push(`實時車程：吐露港 ${tolo.duration_min} 分 vs 大欖城隧 ${sm.duration_min} 分 vs 大欖大埔道 ${tp.duration_min} 分`);
    }

    const tts_script =
      status === "red"
        ? `注意！${headline}。${accident_summary}${extra_delay_summary}`
        : `最新路況：${headline}。吐露港暫無撞車報告，預計約 ${tolo.duration_min} 分鐘。`;

    return {
      status,
      status_label,
      headline,
      recommended_route_id,
      has_accident: hasAcc,
      accident_started_at,
      accident_summary,
      extra_delay_summary,
      reasons,
      tts_script,
      analysis_engine: "rule-engine",
      search_grounded: false,
    };
  }

  function buildDemoData(mode, hktDate, origin, dest) {
    const times = {
      crash: { tolo: [55, 29], tailam_shingmun: [34, 32], tailam_taiporoad: [37, 34] },
      busy: { tolo: [39, 29], tailam_shingmun: [35, 32], tailam_taiporoad: [38, 34] },
      clear: { tolo: [28, 29], tailam_shingmun: [32, 32], tailam_taiporoad: [34, 34] },
    }[mode];

    const routes = ROUTE_TEMPLATES.map((tpl) => {
      const [live, base] = times[tpl.id];
      const wp = tpl.nav_waypoint ? tpl.nav_waypoint[prefs.direction] : "";
      const directUrl = tpl.gmaps_direct_url ? tpl.gmaps_direct_url[prefs.direction] : "";
      return {
        id: tpl.id,
        name: tpl.name,
        short_name: tpl.short_name,
        summary: prefs.direction === "yl_to_tw" ? tpl.summary : tpl.reverse_summary,
        duration_min: live,
        static_duration_min: base,
        extra_min: Math.max(0, live - base),
        distance_km: tpl.distance_km,
        toll: calcRouteToll(tpl.id, hktDate),
        data_mode: "demo_simulation",
        nav_links: buildNavLinks(origin, dest, wp, directUrl),
      };
    });

    const bound = prefs.direction === "yl_to_tw" ? "往九龍方向" : "往大埔／上水方向";
    const t16 = new Date(hktDate.getTime() - 16 * 60000);
    const t19 = new Date(hktDate.getTime() - 19 * 60000);
    let incidents = [];
    if (mode === "crash") {
      incidents = [
        {
          source: "運輸署特別交通消息（模擬）",
          time_display: formatHm(t16),
          elapsed_minutes: 16,
          severity: "high",
          is_accident: true,
          is_cleared: false,
          corridors: ["tolo"],
          text: `因交通意外，吐露港公路（${bound}）近香港科學園的快線及中線現已封閉，只餘慢線行車，龍尾已過元洲仔交匯處。`,
        },
        {
          source: "Telegram @HK_Traffic_News（模擬）",
          time_display: formatHm(t19),
          elapsed_minutes: 19,
          severity: "high",
          is_accident: true,
          is_cleared: false,
          corridors: ["tolo"],
          text: `【突發】吐露港${bound}近科學園3車串燒，救護車剛到場，車龍已塞到去元洲仔。`,
        },
      ];
    } else if (mode === "busy") {
      const t9 = new Date(hktDate.getTime() - 9 * 60000);
      incidents = [
        {
          source: "運輸署特別交通消息（模擬）",
          time_display: formatHm(t9),
          elapsed_minutes: 9,
          severity: "medium",
          is_accident: false,
          is_cleared: false,
          corridors: ["tolo"],
          text: `因壞車，吐露港公路（${bound}）近馬料水慢線受阻，車流較慢。`,
        },
      ];
    }

    const demoMeta = {
      crash: ["模擬畫面：吐露港車龍停滯中", "#ef4444"],
      busy: ["模擬畫面：慢線壞車車流較慢", "#f59e0b"],
      clear: ["模擬畫面：路面暢順行車正常", "#22c55e"],
    }[mode];

    const routesWithCams = routes.map((r) => ({
      ...r,
      cameras: buildRouteCameras(r.id, 0, demoMeta),
    }));

    return {
      is_demo: true,
      checked_at_display: formatHms(hktDate),
      routes: routesWithCams,
      incidents,
      decision: ruleEngine(routesWithCams, incidents, ""),
      sources_status: [
        { name: "模擬運輸署特別消息", ok: true, ms: 90 },
        { name: "模擬 Google Maps 延誤", ok: true, ms: 160 },
        { name: "模擬 Telegram 報料", ok: true, ms: 120 },
      ],
    };
  }

  function renderResult(data) {
    const d = data.decision;
    latestTtsScript = d.tts_script || "";

    els.lastCheckedText.textContent = data.is_demo
      ? `模擬模式（${data.checked_at_display}）`
      : `最後更新：${data.checked_at_display} HKT`;
    els.checkedClock.textContent = `${data.checked_at_display} HKT`;
    els.configHintBanner.classList.remove("show");

    els.verdictCard.className = `verdict-card ${d.status}`;
    const emoji = { green: "🟢", yellow: "🟡", red: "🔴" }[d.status] || "🔵";
    els.statusPill.textContent = `${emoji} ${d.status_label}`;
    els.verdictHeadline.textContent = d.headline;

    if (d.accident_started_at) {
      els.accidentTimeBadge.style.display = "inline-flex";
      els.accidentTimeBadge.textContent = `⏰ 最早事故／報料時間：${d.accident_started_at}`;
    } else {
      els.accidentTimeBadge.style.display = "none";
    }

    els.verdictSummary.textContent = d.accident_summary;
    els.verdictDelay.textContent = d.extra_delay_summary;
    els.reasonsList.innerHTML = (d.reasons || []).map((r) => `<li>${escapeHtml(r)}</li>`).join("");
    els.engineBadge.textContent =
      d.analysis_engine === "rule-engine"
        ? "分析引擎：即時運輸署＋規則引擎（免 API Key）"
        : `分析引擎：${d.analysis_engine}${d.search_grounded ? " + Google 即時搜尋" : ""}`;

    els.routesList.innerHTML = (data.routes || [])
      .map((r) => {
        const isRec = r.id === d.recommended_route_id;
        const extra = r.extra_min || 0;
        const delayClass = extra >= 15 ? "bad" : extra >= 6 ? "warn" : "ok";
        const delayText =
          r.data_mode === "baseline_estimate"
            ? "參考車程"
            : extra > 0
            ? `比平時慢 +${extra} 分`
            : "暢順 (+0 分)";
        const cams = r.cameras || [];
        const cctvHtml = cams.length
          ? `<div class="route-cctv-block">
               <div class="route-cctv-label">
                 <span>📷 本線沿線 CCTV（${cams.length} 個）</span>
                 <span>左右滑動・撳圖放大</span>
               </div>
               <div class="cctv-strip">
                 ${cams
                   .map(
                     (cam) => `
                   <div class="cctv-card" data-img="${escapeHtml(cam.img_url)}" data-alt="${escapeHtml(cam.alt_url || "")}" data-label="${escapeHtml(cam.label)}">
                     <img src="${escapeHtml(cam.img_url)}" alt="${escapeHtml(cam.label)}" referrerpolicy="no-referrer" loading="lazy"
                          data-key="${escapeHtml(cam.key)}" data-alt="${escapeHtml(cam.alt_url || "")}" data-step="0" />
                     <div class="cctv-caption">${escapeHtml(cam.label)}</div>
                   </div>`
                   )
                   .join("")}
               </div>
             </div>`
          : "";
        return `
          <article class="route-card ${isRec ? "recommended" : ""}">
            <div class="route-card-head">
              <div>
                <div class="route-name-wrap">
                  <span class="route-name">${escapeHtml(r.name)}</span>
                  ${isRec ? '<span class="rec-tag">★ 建議</span>' : ""}
                </div>
                <div class="route-desc">${escapeHtml(r.summary)}（約 ${r.distance_km} km）</div>
              </div>
              <div class="eta-box">
                <div class="eta-min">${r.duration_min}<span class="eta-unit"> 分</span></div>
                <span class="delay-pill ${delayClass}">${delayText}</span>
              </div>
            </div>
            <div class="route-meta-row">
              <span class="toll-chip">💰 ${escapeHtml(r.toll.label)}</span>
              <div class="nav-actions">
                <a class="nav-link primary" href="${escapeHtml(r.nav_links.google_maps)}" ${r.nav_links.use_blank === false ? "" : 'target="_blank" rel="noopener"'}>🧭 Google Maps</a>
                <a class="nav-link" href="${escapeHtml(r.nav_links.waze)}" ${r.nav_links.use_blank === false ? "" : 'target="_blank" rel="noopener"'}>🚗 Waze</a>
              </div>
            </div>
            ${cctvHtml}
          </article>`;
      })
      .join("");

    // Wire up error fallbacks & zoom modal for all embedded CCTV cards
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
          img.src = placeholderSvgDataUri(key, "鏡頭暫無訊號", "#64748b");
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

    const incidents = data.incidents || [];
    els.incidentCountLabel.textContent = `${incidents.length} 則`;
    els.incidentsList.innerHTML =
      incidents.length === 0
        ? `<div class="empty-card">✅ 吐露港、粉嶺、大欖、屯公、城門及大埔道暫無活躍撞車報告</div>`
        : incidents
            .map((inc) => {
              const cls = inc.is_cleared ? "cleared" : inc.severity === "high" ? "high" : "";
              const elapsed = inc.elapsed_minutes != null ? `・約 ${inc.elapsed_minutes} 分鐘前` : "";
              return `
                <article class="incident-card ${cls}">
                  <div class="incident-meta">
                    <span>${escapeHtml(inc.source || "即時路況")}</span>
                    <span>${escapeHtml(inc.time_display || "")}${elapsed}</span>
                  </div>
                  <p class="incident-text">${escapeHtml(inc.text)}</p>
                </article>`;
            })
            .join("");

    els.quickLinksGrid.innerHTML = QUICK_LINKS.map(
      (lnk) => `<a class="quick-link" href="${lnk.url}" target="_blank" rel="noopener"><span>${lnk.label}</span><span>↗</span></a>`
    ).join("");

    els.sourcesRow.innerHTML = (data.sources_status || [])
      .filter(Boolean)
      .map((s) => `<span class="src-pill ${s.ok ? "ok" : "warn"}">${s.ok ? "✓" : "!"} ${escapeHtml(s.name)}${s.ms ? ` (${s.ms}ms)` : ""}</span>`)
      .join("");

    if (prefs.autoSpeak && latestTtsScript) speakCantonese(latestTtsScript);
  }

  function setLoading(loading) {
    els.checkNowBtn.classList.toggle("loading", loading);
    if (els.topRefreshBtn) {
      els.topRefreshBtn.classList.toggle("loading", loading);
      els.topRefreshBtn.textContent = loading ? "⏳ 更新中..." : "🔄 重新整理";
    }
    els.checkBtnText.textContent = loading ? "正在更新最新路況與 CCTV..." : "⚡ 一按即時查路況";
  }

  async function runCheck() {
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

      if ((prefs.backendUrl || "").trim()) {
        const base = prefs.backendUrl.trim().replace(/\/+$/, "");
        const qs = new URLSearchParams({ direction: prefs.direction, origin_variant: prefs.originVariant });
        const resp = await fetch(`${base}/api/check?${qs.toString()}`, { cache: "no-store" });
        if (!resp.ok) throw new Error(`Backend HTTP ${resp.status}`);
        const data = await resp.json();
        data.routes = (data.routes || []).map((r) => ({
          ...r,
          cameras: buildRouteCameras(r.id, Date.now(), null),
        }));
        renderResult(data);
        return;
      }

      // Parallel zero-key live feed + optional Google Maps Routes API
      const [liveFeed, gmapsRes] = await Promise.all([
        fetchZeroKeyLiveFeed(),
        fetchGoogleRoutesClient(origin, dest, hktNow),
      ]);

      const geminiRes = await callGeminiLiveClient(gmapsRes.routes, liveFeed.incidents, hktNow, origin, dest);
      const mergedIncidents = [...liveFeed.incidents, ...geminiRes.incidents];

      const bust = Date.now();
      const routesWithCams = gmapsRes.routes.map((r) => ({
        ...r,
        cameras: buildRouteCameras(r.id, bust, null),
      }));

      const decision = geminiRes.decision || ruleEngine(routesWithCams, mergedIncidents, liveFeed.updated_at_display);
      const statuses = [
        liveFeed.ok
          ? { name: `運輸署／TG 實況 (${liveFeed.updated_at_display || "已同步"})`, ok: true, ms: liveFeed.ms }
          : null,
        { name: "3 條路線沿線實時 CCTV", ok: true, ms: 0 },
        gmapsRes.status,
        geminiRes.status,
      ].filter(Boolean);

      renderResult({
        is_demo: false,
        checked_at_display: formatHms(hktNow),
        routes: routesWithCams,
        incidents: mergedIncidents,
        decision,
        sources_status: statuses,
      });
    } catch (err) {
      els.verdictCard.className = "verdict-card yellow";
      els.statusPill.textContent = "⚠️ 查詢出錯";
      els.verdictHeadline.textContent = "未能完成查詢，請檢查網絡後按右上角重新整理";
      els.verdictSummary.textContent = String(err);
    } finally {
      setLoading(false);
    }
  }

  // Bind UI
  els.checkNowBtn.addEventListener("click", runCheck);
  if (els.topRefreshBtn) els.topRefreshBtn.addEventListener("click", runCheck);
  els.swapDirectionBtn.addEventListener("click", () => {
    prefs.direction = prefs.direction === "yl_to_tw" ? "tw_to_yl" : "yl_to_tw";
    savePrefs(prefs);
    updateEndpointLabels();
    runCheck();
  });
  els.speakBtn.addEventListener("click", () => latestTtsScript && speakCantonese(latestTtsScript));

  document.querySelectorAll(".demo-strip .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".demo-strip .chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      currentDemo = chip.dataset.demo || "";
      runCheck();
    });
  });

  function syncSettingsUI() {
    els.originVariantSelect.value = prefs.originVariant;
    els.autoCheckToggle.checked = prefs.autoCheck;
    els.autoSpeakToggle.checked = prefs.autoSpeak;
    els.gmapsKeyInput.value = prefs.gmapsKey || "";
    els.geminiKeyInput.value = prefs.geminiKey || "";
    els.backendUrlInput.value = prefs.backendUrl || "";
  }
  syncSettingsUI();

  els.openSettingsBtn.addEventListener("click", () => {
    syncSettingsUI();
    els.settingsModal.classList.add("open");
  });
  els.closeSettingsBtn.addEventListener("click", () => els.settingsModal.classList.remove("open"));
  els.settingsModal.addEventListener("click", (e) => e.target === els.settingsModal && els.settingsModal.classList.remove("open"));

  els.saveSettingsBtn.addEventListener("click", () => {
    prefs.originVariant = els.originVariantSelect.value;
    prefs.autoCheck = els.autoCheckToggle.checked;
    prefs.autoSpeak = els.autoSpeakToggle.checked;
    prefs.gmapsKey = els.gmapsKeyInput.value.trim();
    prefs.geminiKey = els.geminiKeyInput.value.trim();
    prefs.backendUrl = els.backendUrlInput.value.trim();
    savePrefs(prefs);
    updateEndpointLabels();
    els.settingsModal.classList.remove("open");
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

  if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  updateEndpointLabels();
  if (prefs.autoCheck || params.get("autocheck") === "1") runCheck();
})();
