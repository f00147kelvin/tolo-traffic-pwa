(() => {
  const STORAGE_KEY = "tolo_static_pwa_v1";

  const ORIGINS = {
    taishuha: {
      id: "taishuha",
      name: "元朗天后廟（大樹下天后古廟）",
      lat: 22.4288,
      lng: 114.0346,
    },
    kauhui: {
      id: "kauhui",
      name: "元朗舊墟天后古廟",
      lat: 22.4480,
      lng: 114.0322,
    },
  };

  const DEST = {
    id: "puikiu",
    name: "大圍培僑書院",
    lat: 22.3746,
    lng: 114.1733,
  };

  const ROUTE_TEMPLATES = [
    {
      id: "tolo",
      name: "吐露港公路（主線）",
      short_name: "吐露港",
      summary: "新田公路 ➔ 粉嶺公路 ➔ 吐露港公路 ➔ 大圍",
      reverse_summary: "大圍 ➔ 吐露港公路 ➔ 粉嶺公路 ➔ 新田公路",
      baseline_minutes: 29,
      distance_km: 32.5,
      via: [{ lat: 22.4265, lng: 114.2055 }],
      keywords: ["吐露港", "粉嶺公路", "新田公路", "元洲仔", "科學園", "馬料水", "大埔公路", "康樂園", "白石角"],
    },
    {
      id: "tailam_tsingsha",
      name: "大欖隧道 ➔ 青沙公路",
      short_name: "大欖＋青沙",
      summary: "青朗公路 ➔ 大欖隧道 ➔ 青沙公路（尖山／沙田嶺）➔ 大圍",
      reverse_summary: "大圍 ➔ 青沙公路（沙田嶺／尖山）➔ 大欖隧道 ➔ 元朗",
      baseline_minutes: 31,
      distance_km: 27.8,
      via: [
        { lat: 22.4110, lng: 114.0630 },
        { lat: 22.3568, lng: 114.1578 },
      ],
      keywords: ["大欖隧道", "大欖", "青朗公路", "汀九橋", "青沙公路", "尖山隧道", "沙田嶺隧道", "大圍隧道"],
    },
    {
      id: "tuenmun_shingmun",
      name: "屯門公路 ➔ 城門隧道",
      short_name: "屯公＋城隧",
      summary: "元朗公路 ➔ 屯門公路 ➔ 象鼻山路 ➔ 城門隧道 ➔ 大圍",
      reverse_summary: "大圍 ➔ 城門隧道 ➔ 象鼻山路 ➔ 屯門公路 ➔ 元朗",
      baseline_minutes: 35,
      distance_km: 30.2,
      via: [
        { lat: 22.3712, lng: 114.0550 },
        { lat: 22.3820, lng: 114.1475 },
      ],
      keywords: ["屯門公路", "元朗公路", "城門隧道", "象鼻山路", "荃灣路", "美林", "深井"],
    },
  ];

  // Verified official HK Transport Department CCTV keys (Yuen Long -> Fanling -> Tolo -> Tai Wai + Alt)
  const FALLBACK_CCTV_CAMERAS = [
    { key: "BC101F", label: "新田公路近錦繡花園", corridor: "tolo" },
    { key: "FH107F", label: "粉嶺公路近百和路", corridor: "tolo" },
    { key: "TH701F", label: "吐露港近梅樹坑", corridor: "tolo" },
    { key: "TH703F", label: "吐露港近馬窩", corridor: "tolo" },
    { key: "TH114F", label: "吐露港近元洲仔交匯處", corridor: "tolo" },
    { key: "TH110F", label: "吐露港近香港科學園", corridor: "tolo" },
    { key: "TH101F", label: "吐露港近馬料水交匯處", corridor: "tolo" },
    { key: "ST701F", label: "吐露港近沙田污水處理廠", corridor: "tolo" },
    { key: "TL102F", label: "大欖隧道元朗入口", corridor: "tailam_tsingsha" },
    { key: "SM934F", label: "城門隧道沙田入口", corridor: "tuenmun_shingmun" },
  ];
  const CCTV_DIR_CACHE_KEY = "tolo_cctv_dir_v2";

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
      return { ...defaultPrefs, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") };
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
    if (routeId === "tailam_tsingsha") {
      const tl = calcTaiLamToll(hktDate);
      const total = tl.toll + 8;
      return { total_hkd: total, label: `大欖 $${tl.toll}（${tl.label}）＋ 青沙 $8`, detail: `$${total}` };
    }
    return { total_hkd: 8, label: "城門隧道劃一 $8", detail: "$8" };
  }

  function isAndroid() {
    return /Android/i.test(navigator.userAgent || "");
  }

  function buildNavLinks(origin, dest, via) {
    const gParams = new URLSearchParams({
      api: "1",
      origin: `${origin.lat},${origin.lng}`,
      destination: `${dest.lat},${dest.lng}`,
      waypoints: via.map((p) => `${p.lat},${p.lng}`).join("|"),
      travelmode: "driving",
    });
    const gWebUrl = `https://www.google.com/maps/dir/?${gParams.toString()}`;
    const wParams = new URLSearchParams({
      ll: `${dest.lat},${dest.lng}`,
      navigate: "yes",
    });
    const wWebUrl = `https://waze.com/ul?${wParams.toString()}`;

    if (isAndroid()) {
      // Force Android to launch native Google Maps app (com.google.android.apps.maps), NOT Google Go
      const gIntent =
        `intent://www.google.com/maps/dir/?${gParams.toString()}` +
        `#Intent;scheme=https;package=com.google.android.apps.maps;` +
        `S.browser_fallback_url=${encodeURIComponent(gWebUrl)};end`;
      const wIntent =
        `intent://waze.com/ul?${wParams.toString()}` +
        `#Intent;scheme=https;package=com.waze;` +
        `S.browser_fallback_url=${encodeURIComponent(wWebUrl)};end`;
      return {
        google_maps: gIntent,
        waze: wIntent,
        use_blank: false,
      };
    }

    return {
      google_maps: gWebUrl,
      waze: wWebUrl,
      use_blank: true,
    };
  }

  async function loadVerifiedCctvList() {
    // Try 24h cached official DATA.GOV.HK camera list first
    try {
      const cached = JSON.parse(localStorage.getItem(CCTV_DIR_CACHE_KEY) || "null");
      if (cached && Array.isArray(cached.cameras) && cached.cameras.length >= 4 && Date.now() - cached.ts < 86400000) {
        return cached.cameras;
      }
    } catch {}

    // Attempt live fetch of official HK Transport Dept CCTV XML (if browser CORS permits)
    try {
      const resp = await fetch("https://static.data.gov.hk/td/traffic-snapshot-images/code/Traffic_Camera_Locations_Tc.xml", {
        cache: "no-store",
      });
      if (resp.ok) {
        const xmlText = await resp.text();
        const doc = new DOMParser().parseFromString(xmlText, "application/xml");
        const nodes = Array.from(doc.querySelectorAll("image"));
        const rules = [
          ["新田公路", "tolo", 1],
          ["粉嶺公路", "tolo", 2],
          ["吐露港公路", "tolo", 3],
          ["大欖隧道", "tailam_tsingsha", 4],
          ["城門隧道", "tuenmun_shingmun", 5],
        ];
        const picked = [];
        const seen = new Set();
        for (const node of nodes) {
          const key = (node.querySelector("key")?.textContent || "").trim();
          const desc = (node.querySelector("description")?.textContent || "").trim();
          const url = (node.querySelector("url")?.textContent || "").trim();
          if (!key || !desc || seen.has(key)) continue;
          for (const [kw, corridor, rank] of rules) {
            if (desc.includes(kw)) {
              seen.add(key);
              picked.push({ rank, key, label: desc, corridor, url: url || `https://tdcctv.data.one.gov.hk/${key}.JPG` });
              break;
            }
          }
        }
        picked.sort((a, b) => a.rank - b.rank);
        const tolo = picked.filter((c) => c.corridor === "tolo").slice(0, 8);
        const alt = picked.filter((c) => c.corridor !== "tolo").slice(0, 2);
        const list = [...tolo, ...alt];
        if (list.length >= 4) {
          try {
            localStorage.setItem(CCTV_DIR_CACHE_KEY, JSON.stringify({ ts: Date.now(), cameras: list }));
          } catch {}
          return list;
        }
      }
    } catch {}

    return FALLBACK_CCTV_CAMERAS.map((c) => ({
      ...c,
      url: `https://tdcctv.data.one.gov.hk/${c.key}.JPG`,
    }));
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

  async function fetchGoogleRoutesClient(origin, dest, hktDate) {
    const t0 = performance.now();
    const key = (prefs.gmapsKey || "").trim();
    const makeBase = (tpl) => {
      const via = prefs.direction === "yl_to_tw" ? tpl.via : [...tpl.via].reverse();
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
        nav_links: buildNavLinks(origin, dest, via),
      };
    };

    if (!key) {
      return {
        routes: ROUTE_TEMPLATES.map(makeBase),
        status: { id: "google_maps", name: "Google Maps 即時路況", ok: false, configured: false, ms: 0, error: "未填 Key" },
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
        status: { id: "google_maps", name: "Google Maps 即時路況", ok: true, configured: true, ms: Math.round(performance.now() - t0) },
      };
    } catch (err) {
      return {
        routes: ROUTE_TEMPLATES.map(makeBase),
        status: { id: "google_maps", name: "Google Maps 即時路況", ok: false, configured: true, ms: Math.round(performance.now() - t0), error: String(err) },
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

  async function callGeminiLiveClient(routes, hktDate, origin, dest) {
    const key = (prefs.geminiKey || "").trim();
    if (!key) return { decision: null, incidents: [], status: { id: "gemini", name: "Gemini 即時搜尋分析", ok: false, ms: 0, error: "未填 Key" } };

    const t0 = performance.now();
    const nowStr = `${hktDate.getFullYear()}-${String(hktDate.getMonth() + 1).padStart(2, "0")}-${String(hktDate.getDate()).padStart(2, "0")} ${formatHms(hktDate)} HKT`;
    const systemPrompt =
      `你係香港本地路況分析助手，專幫司機決定由「${origin.name}」去「${dest.name}」應行吐露港定改道。` +
      `請用 Google Search 搜尋香港過去 2 小時內「吐露港公路 交通意外 撞車 塞車」、「粉嶺公路 意外」、「運輸署 特別交通消息」同「香港交通 吐露港」最新實況，切勿將舊日子新聞當今日。` +
      `必須只輸出純 JSON：\n` +
      `{"status":"green|yellow|red","status_label":"暢順照行|輕微擠塞|可考慮改道|建議改道","headline":"25字內廣東話結論","recommended_route_id":"tolo|tailam_tsingsha|tuenmun_shingmun","has_accident":false,"accident_started_at":null,"accident_summary":"一句講明有冇撞車位置封線","extra_delay_summary":"時間與隧道費對比","reasons":["重點1","重點2"],"tts_script":"45字內自然廣東話播報稿","incidents":[{"source":"來源","time_display":"HH:MM","text":"事故內容","severity":"high|medium|low","is_cleared":false}]}`;

    try {
      const resp = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key,
        },
        body: JSON.stringify({
          model: "gemini-helium",
          system_instruction: systemPrompt,
          tools: [{ type: "google_search" }],
          store: false,
          input: `現時香港時間：${nowStr}。以下係三條候選路線數據：${JSON.stringify(
            routes.map((r) => ({
              id: r.id,
              name: r.name,
              live_min: r.duration_min,
              normal_min: r.static_duration_min,
              extra_min: r.extra_min,
              toll: r.toll.label,
              mode: r.data_mode,
            }))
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
        status: { id: "gemini", name: "Gemini 即時搜尋分析", ok: true, ms: Math.round(performance.now() - t0) },
      };
    } catch (err) {
      return {
        decision: null,
        incidents: [],
        status: { id: "gemini", name: "Gemini 即時搜尋分析", ok: false, ms: Math.round(performance.now() - t0), error: String(err) },
      };
    }
  }

  function ruleEngine(routes, incidents) {
    const map = Object.fromEntries(routes.map((r) => [r.id, r]));
    const tolo = map.tolo;
    const altBest = map.tailam_tsingsha.duration_min <= map.tuenmun_shingmun.duration_min ? map.tailam_tsingsha : map.tuenmun_shingmun;
    const saved = tolo.duration_min - altBest.duration_min;
    const activeTolo = incidents.filter((i) => !i.is_cleared);
    const hasAcc = activeTolo.some((i) => i.is_accident || i.severity === "high");
    const hasLive = tolo.data_mode !== "baseline_estimate";

    let status = "green";
    let status_label = "暢順照行";
    let recommended_route_id = "tolo";
    let headline = "吐露港暢順無撞車，照行主線最慳錢最快";

    if (hasAcc || tolo.extra_min >= 15) {
      status = "red";
      status_label = "建議改道";
      recommended_route_id = altBest.id;
      headline = saved > 0
        ? `吐露港撞車大塞，立即改行${altBest.short_name}（快約 ${saved} 分鐘）`
        : `吐露港有嚴重事故，建議改行${altBest.short_name}`;
    } else if (activeTolo.length > 0 || tolo.extra_min >= 7 || saved >= 6) {
      status = "yellow";
      status_label = saved >= 6 ? "可考慮改道" : "輕微擠塞";
      recommended_route_id = saved >= 6 ? altBest.id : "tolo";
      headline = saved >= 6
        ? `吐露港慢車（+${tolo.extra_min} 分鐘），改行${altBest.short_name}快約 ${saved} 分鐘`
        : `吐露港輕微慢車（約 +${tolo.extra_min} 分鐘），暫仍可照行`;
    }

    const firstInc = activeTolo[0];
    const accident_started_at = firstInc?.time_display
      ? firstInc.elapsed_minutes != null
        ? `${firstInc.time_display}（約 ${firstInc.elapsed_minutes} 分鐘前）`
        : firstInc.time_display
      : null;

    const accident_summary = firstInc
      ? firstInc.text
      : "未見吐露港撞車報告（請同時查看下方運輸署 CCTV 實時快拍及 Threads 快捷鍵確認）。";

    const extra_delay_summary = hasLive
      ? saved > 0
        ? `吐露港現需約 ${tolo.duration_min} 分鐘（比平時 +${tolo.extra_min} 分鐘）；改行${altBest.short_name}約 ${altBest.duration_min} 分鐘，快 ${saved} 分鐘（隧道費 ${altBest.toll.detail}）。`
        : `吐露港現需約 ${tolo.duration_min} 分鐘（額外 +${tolo.extra_min} 分鐘，免隧道費），比${altBest.short_name}（${altBest.duration_min} 分鐘，${altBest.toll.detail}）更快。`
      : "尚未於設定填寫 Google Maps / Gemini API Key，現顯示基準車程＋即時香港隧道費＋下方運輸署實時 CCTV 快拍。";

    const reasons = [];
    if (accident_started_at) reasons.push(`最早事故／報料時間：${accident_started_at}`);
    reasons.push(`實時隧道費：吐露港 $0｜大欖＋青沙 ${map.tailam_tsingsha.toll.detail}｜城門隧道 $8`);
    if (hasLive) {
      reasons.push(`Google Maps 車程：吐露港 ${tolo.duration_min} 分 vs 大欖青沙 ${map.tailam_tsingsha.duration_min} 分 vs 屯公城隧 ${map.tuenmun_shingmun.duration_min} 分`);
    } else {
      reasons.push("可按右上角 ⚙️ 貼上免費額度 Google Maps / Gemini Key 解鎖自動即時延誤分析");
    }

    const tts_script =
      status === "red"
        ? `注意！${headline}。${accident_summary}${extra_delay_summary}`
        : `最新路況：${headline}。吐露港預計約 ${tolo.duration_min} 分鐘。`;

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
      crash: { tolo: [55, 29], tailam_tsingsha: [34, 31], tuenmun_shingmun: [39, 35] },
      busy: { tolo: [39, 29], tailam_tsingsha: [35, 31], tuenmun_shingmun: [41, 35] },
      clear: { tolo: [28, 29], tailam_tsingsha: [31, 31], tuenmun_shingmun: [35, 35] },
    }[mode];

    const routes = ROUTE_TEMPLATES.map((tpl) => {
      const [live, base] = times[tpl.id];
      const via = prefs.direction === "yl_to_tw" ? tpl.via : [...tpl.via].reverse();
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
        nav_links: buildNavLinks(origin, dest, via),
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
          text: `因交通意外，吐露港公路（${bound}）近香港科學園的快線及中線現已封閉，只餘慢線行車，龍尾已過元洲仔交匯處。`,
        },
        {
          source: "Telegram @HK_Traffic_News（模擬）",
          time_display: formatHm(t19),
          elapsed_minutes: 19,
          severity: "high",
          is_accident: true,
          is_cleared: false,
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
          text: `因壞車，吐露港公路（${bound}）近馬料水慢線受阻，車流較慢。`,
        },
      ];
    }

    const demoMeta = {
      crash: ["模擬畫面：吐露港車龍停滯中", "#ef4444"],
      busy: ["模擬畫面：慢線壞車車流較慢", "#f59e0b"],
      clear: ["模擬畫面：路面暢順行車正常", "#22c55e"],
    }[mode];

    const cameras = FALLBACK_CCTV_CAMERAS.slice(0, 6).map((c) => ({
      ...c,
      img_url: placeholderSvgDataUri(c.key, demoMeta[0], demoMeta[1]),
      fallback_url: placeholderSvgDataUri(c.key, demoMeta[0], demoMeta[1]),
    }));

    return {
      is_demo: true,
      checked_at_display: formatHms(hktDate),
      routes,
      incidents,
      cameras,
      decision: ruleEngine(routes, incidents),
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

    if (!data.is_demo && !prefs.backendUrl && (!prefs.gmapsKey || !prefs.geminiKey)) {
      const missing = [];
      if (!prefs.gmapsKey) missing.push("Google Maps Key");
      if (!prefs.geminiKey) missing.push("Gemini Key");
      els.configHintBanner.innerHTML =
        `💡 純前端即時模式運行中（已直接載入運輸署 CCTV 及香港實時隧道費）。按右上角 <strong>⚙️</strong> 填入免費 <strong>${missing.join(" + ")}</strong> 即可解鎖精準額外延誤分鐘同 AI 搜尋撞車！`;
      els.configHintBanner.classList.add("show");
    } else {
      els.configHintBanner.classList.remove("show");
    }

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
        ? "分析引擎：即時規則引擎"
        : `分析引擎：${d.analysis_engine}${d.search_grounded ? " + Google 即時搜尋" : ""}`;

    els.routesList.innerHTML = (data.routes || [])
      .map((r) => {
        const isRec = r.id === d.recommended_route_id;
        const extra = r.extra_min || 0;
        const delayClass = extra >= 15 ? "bad" : extra >= 6 ? "warn" : "ok";
        const delayText =
          r.data_mode === "baseline_estimate"
            ? "基準估算"
            : extra > 0
            ? `比平時慢 +${extra} 分`
            : "暢順 (+0 分)";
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
          </article>`;
      })
      .join("");

    const incidents = data.incidents || [];
    els.incidentCountLabel.textContent = `${incidents.length} 則`;
    els.incidentsList.innerHTML =
      incidents.length === 0
        ? `<div class="empty-card">✅ 暫無偵測到活躍吐露港撞車消息（可同時核對下方 CCTV 及 Threads）</div>`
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

    els.cctvStrip.innerHTML = (data.cameras || [])
      .map(
        (cam) => `
          <div class="cctv-card" data-img="${escapeHtml(cam.img_url)}" data-alt="${escapeHtml(cam.alt_url || "")}" data-label="${escapeHtml(cam.label)}">
            <img src="${escapeHtml(cam.img_url)}" alt="${escapeHtml(cam.label)}" referrerpolicy="no-referrer" loading="eager"
                 data-key="${escapeHtml(cam.key)}" data-alt="${escapeHtml(cam.alt_url || "")}" data-step="0" />
            <div class="cctv-caption">${escapeHtml(cam.label)}</div>
          </div>`
      )
      .join("");

    els.cctvStrip.querySelectorAll(".cctv-card img").forEach((img) => {
      img.addEventListener("error", () => {
        const step = Number(img.dataset.step || "0");
        const key = img.dataset.key || "";
        const altUrl = img.dataset.alt || "";
        if (step === 0 && altUrl) {
          img.dataset.step = "1";
          img.src = altUrl;
          const card = img.closest(".cctv-card");
          if (card) card.dataset.img = altUrl;
        } else if (step <= 1 && key) {
          img.dataset.step = "2";
          const plainUrl = `https://tdcctv.data.one.gov.hk/${encodeURIComponent(key)}.JPG`;
          img.src = plainUrl;
          const card = img.closest(".cctv-card");
          if (card) card.dataset.img = plainUrl;
        } else {
          img.dataset.step = "3";
          img.src = placeholderSvgDataUri(key, "鏡頭暫停服務／未能載入", "#64748b");
        }
      });
    });

    els.cctvStrip.querySelectorAll(".cctv-card").forEach((card) => {
      card.addEventListener("click", () => {
        els.cctvModalTitle.textContent = card.dataset.label || "CCTV 快拍";
        const imgEl = card.querySelector("img");
        els.cctvModalImg.referrerPolicy = "no-referrer";
        els.cctvModalImg.src = (imgEl && imgEl.src) || card.dataset.img;
        els.cctvModal.classList.add("open");
      });
    });

    els.quickLinksGrid.innerHTML = QUICK_LINKS.map(
      (lnk) => `<a class="quick-link" href="${lnk.url}" target="_blank" rel="noopener"><span>${lnk.label}</span><span>↗</span></a>`
    ).join("");

    els.sourcesRow.innerHTML = (data.sources_status || [])
      .map((s) => `<span class="src-pill ${s.ok ? "ok" : "warn"}">${s.ok ? "✓" : "!"} ${escapeHtml(s.name)}${s.ms ? ` (${s.ms}ms)` : ""}</span>`)
      .join("");

    if (prefs.autoSpeak && latestTtsScript) speakCantonese(latestTtsScript);
  }

  function setLoading(loading) {
    els.checkNowBtn.classList.toggle("loading", loading);
    els.checkBtnText.textContent = loading ? "正在掃描最新路況與 CCTV..." : "⚡ 一按即時查路況";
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

      // If user configured a FastAPI backend URL, delegate full check to it
      if ((prefs.backendUrl || "").trim()) {
        const base = prefs.backendUrl.trim().replace(/\/+$/, "");
        const qs = new URLSearchParams({ direction: prefs.direction, origin_variant: prefs.originVariant });
        const resp = await fetch(`${base}/api/check?${qs.toString()}`, { cache: "no-store" });
        if (!resp.ok) throw new Error(`Backend HTTP ${resp.status}`);
        const data = await resp.json();
        data.cameras = (data.cameras || []).map((c) => ({ ...c, img_url: `${base}${c.proxy_url}?t=${Date.now()}` }));
        renderResult(data);
        return;
      }

      // Pure Static Standalone Mode (zero server needed!)
      const [gmapsRes, rawCams] = await Promise.all([
        fetchGoogleRoutesClient(origin, dest, hktNow),
        loadVerifiedCctvList(),
      ]);
      const geminiRes = await callGeminiLiveClient(gmapsRes.routes, hktNow, origin, dest);
      const bust = Math.floor(Date.now() / 60000); // 1-minute bucket matches TD 2-min cadence
      const cameras = rawCams.map((c) => {
        const baseImg = (c.url || `https://tdcctv.data.one.gov.hk/${c.key}.JPG`).replace(/^http:\/\//i, "https://");
        return {
          ...c,
          img_url: `${baseImg}?t=${bust}`,
          alt_url: `https://tdcctv.data.one.gov.hk/image?key=${encodeURIComponent(c.key)}&t=${bust}`,
        };
      });

      const decision = geminiRes.decision || ruleEngine(gmapsRes.routes, geminiRes.incidents);
      renderResult({
        is_demo: false,
        checked_at_display: formatHms(hktNow),
        routes: gmapsRes.routes,
        incidents: geminiRes.incidents,
        cameras,
        decision,
        sources_status: [
          gmapsRes.status,
          geminiRes.status,
          { id: "cctv", name: "運輸署直連 CCTV", ok: true, ms: 0 },
        ],
      });
    } catch (err) {
      els.verdictCard.className = "verdict-card yellow";
      els.statusPill.textContent = "⚠️ 查詢出錯";
      els.verdictHeadline.textContent = "未能完成查詢，請檢查網絡或 API Key";
      els.verdictSummary.textContent = String(err);
    } finally {
      setLoading(false);
    }
  }

  // Bind UI
  els.checkNowBtn.addEventListener("click", runCheck);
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
