(() => {
  // All-Hong-Kong Automatic Route Parser, Polyline Tracer, Same-Direction Detector/CCTV Matcher,
  // Dynamic 2025/2026 HK Toll Calculator, and Compact Trip Share Encoder (Zero API Key).

  const BOUND_VECS = {
    N: [0, 1],
    S: [0, -1],
    E: [1, 0],
    W: [-1, 0],
  };

  const CIRCLED = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩", "⑪", "⑫"];

  // All major Hong Kong toll tunnels (2025/2026 official private-car HKT schedules)
  const HK_TUNNEL_DEFS = [
    { id: "tailam", name: "大欖隧道", kws: ["大欖隧道", "Tai Lam Tunnel"], nameKws: ["大欖"] },
    { id: "shingmun", name: "城門隧道", kws: ["城門隧道", "Shing Mun Tunnel"], nameKws: ["城門", "城隧"] },
    { id: "lionrock", name: "獅子山隧道", kws: ["獅子山隧道", "Lion Rock Tunnel"], nameKws: ["獅隧", "獅子山"] },
    { id: "tatescairn", name: "大老山隧道", kws: ["大老山隧道", "Tate's Cairn Tunnel"], nameKws: ["大老山"] },
    { id: "tsingsha", name: "青沙隧道", kws: ["尖山隧道", "沙田嶺隧道", "大圍隧道", "Eagle's Nest Tunnel", "Sha Tin Heights Tunnel"], nameKws: ["青沙", "尖山", "沙田嶺"] },
    { id: "aberdeen", name: "香港仔隧道", kws: ["香港仔隧道", "Aberdeen Tunnel"], nameKws: ["香隧", "香港仔隧道"] },
    { id: "cht", name: "紅隧", kws: ["紅磡海底隧道", "Cross-Harbour Tunnel", "Cross Harbour Tunnel"], nameKws: ["紅隧"] },
    { id: "ehc", name: "東隧", kws: ["東區海底隧道", "Eastern Harbour Crossing", "Eastern Harbour Tunnel"], nameKws: ["東隧"] },
    { id: "whc", name: "西隧", kws: ["西區海底隧道", "Western Harbour Crossing", "Western Harbour Tunnel"], nameKws: ["西隧"] },
  ];

  // Exact measured OSM/Valhalla tunnel-bore midpoints for ALL 9 Hong Kong toll tunnels.
  // Eliminates 100% of text false positives (e.g. "西區海底隧道" matching "海底隧道" or Tuen Mun Rd near Tai Lam)
  // and 100% of text false negatives (when OSM labels a tunnel as "青朗公路"/"康莊道"/"青沙公路")!
  const HK_TUNNEL_BORES = [
    { id: "tailam", pts: [[22.39731, 114.06112]], r: 240 },
    { id: "shingmun", pts: [[22.37853, 114.15767]], r: 240 },
    { id: "lionrock", pts: [[22.35156, 114.17741]], r: 240 },
    { id: "tatescairn", pts: [[22.36069, 114.21110]], r: 260 },
    // Tsing Sha: real highway passes <= 40 m from these bore points, but the FREE Tai Po Road (Piper's Hill /
    // Sha Tin Heights) runs only 179-210 m away -> tight 100 m radius so Tai Po Road is never billed as 青沙 $8!
    { id: "tsingsha", pts: [[22.34950, 114.15603], [22.36002, 114.16346]], r: 100 },
    { id: "aberdeen", pts: [[22.26247, 114.18052]], r: 240 },
    { id: "whc", pts: [[22.29540, 114.15142]], r: 300 },
    { id: "cht", pts: [[22.29181, 114.18200]], r: 300 },
    { id: "ehc", pts: [[22.29439, 114.22144]], r: 300 },
  ];

  function detectTunnelsFromText(roadText, routeName) {
    // Strip 西區海底隧道 / 東區海底隧道 before checking bare 海底隧道 so CHT is never falsely double-counted!
    const rTxt = String(roadText || "");
    const nTxt = String(routeName || "");
    const rNoWhcEhc = rTxt.replace(/西區海底隧道|東區海底隧道/g, "");
    return HK_TUNNEL_DEFS.filter((t) => {
      if (t.id === "cht") {
        return (
          t.kws.some((kw) => rTxt.includes(kw)) ||
          rNoWhcEhc.includes("海底隧道") ||
          (nTxt && (t.kws.some((kw) => nTxt.includes(kw)) || (t.nameKws || []).some((kw) => nTxt.includes(kw))))
        );
      }
      return (
        t.kws.some((kw) => rTxt.includes(kw)) ||
        (nTxt && (t.kws.some((kw) => nTxt.includes(kw)) || (t.nameKws || []).some((kw) => nTxt.includes(kw))))
      );
    }).map((t) => t.id);
  }

  function inferStopsRequireTolls(catalog, stops, customName) {
    if (detectTunnelsFromText("", customName || "").length > 0) return true;
    const list = Array.isArray(stops) ? stops : [];
    if (list.length < 2) return false;
    // Crossing Victoria Harbour in Hong Kong always uses a toll tunnel (CHT/EHC/WHC)
    const lats = list.map((s) => s.lat);
    if (Math.min(...lats) < 22.292 && Math.max(...lats) > 22.298) return true;
    // Check if any intermediate waypoint sits directly on a HK toll-tunnel corridor
    const mids = list.slice(1, -1);
    const dets = (catalog && catalog.detectors) || [];
    const TOLL_APPROACH_KWS = [
      "大老山", "大欖隧道", "青朗公路", "城門隧道", "獅子山隧道",
      "尖山隧道", "沙田嶺隧道", "青沙公路", "西區海底", "東區海底", "海底隧道", "香港仔隧道",
    ];
    for (const mp of mids) {
      for (const d of dets) {
        const road = String(d[1] || "");
        if (!TOLL_APPROACH_KWS.some((kw) => road.includes(kw))) continue;
        if (haversineM(mp.lat, mp.lng, d[3], d[4]) <= 400) return true;
      }
    }
    return false;
  }

  function enforceGoogleMapsTollFlag(rawUrl, avoidTolls) {
    const url = String(rawUrl || "").trim();
    if (!url || !/\/maps\/dir\//i.test(url)) return url;

    // Official ?api=1 URLs: toll preference is the avoid=tolls query param (NEVER inject /data= blocks!)
    if (/[?&]api=1(?:&|$)/i.test(url)) {
      const cleaned = url.replace(/([?&])avoid=tolls(&|$)/i, (_m, pre, post) => (post ? pre : "")).replace(/[?&]$/, "");
      return avoidTolls ? `${cleaned}&avoid=tolls` : cleaned;
    }

    const flag = avoidTolls ? "!2b1" : "!2b0";

    // Bare /maps/dir/A/B without /data= -> append minimal valid driving data block (needs >= 2 real stop segments)
    if (!/\/data=/i.test(url)) {
      const [base, rest] = url.split(/(?=[?#])/);
      const cleanBase = base.replace(/\/+$/, "");
      const segs = (cleanBase.match(/\/maps\/dir\/(.*)$/i) || [])[1] || "";
      const stopSegs = segs.split("/").filter((s) => s && !s.startsWith("@"));
      if (stopSegs.length < 2) return url;
      return `${cleanBase}/data=!4m4!4m3!2m1${flag}!3e0${rest || ""}`;
    }

    // Case 1: Already has !2b0 or !2b1 -> swap in place (container element counts stay identical)
    if (/!2b[01](?=[!?#&]|$)/.test(url)) {
      return url.replace(/!2b[01](?=[!?#&]|$)/g, flag);
    }

    const bump4m = (u, delta) =>
      u.replace(/\/data=!4m(\d+)!4m(\d+)/, (_m, a, b) => `/data=!4m${Number(a) + delta}!4m${Number(b) + delta}`);

    // Case 2: Has !2mN route-options block (e.g. !2m1!11b1!3e0) -> insert !2b0/1 and bump !2mN and !4m counts by +1
    if (/!2m(\d+)(![^/?#]*!3e\d)/.test(url)) {
      const out = url.replace(/!2m(\d+)(![^/?#]*!3e\d)/, (_m, n, rest) => `!2m${Number(n) + 1}${flag}${rest}`);
      return bump4m(out, 1);
    }

    // Case 3: Ends with !3e0 without !2m block -> insert !2m1!2b0/1 before !3e0 and bump !4m counts by +2
    if (/!3e0(?=[?#]|$)/.test(url)) {
      const out = url.replace(/!3e0(?=[?#]|$)/, `!2m1${flag}!3e0`);
      return bump4m(out, 2);
    }

    return url;
  }

  // Official GovHK General Holidays 2026 & 2027 (in addition to every Sunday)
  const HK_GENERAL_HOLIDAYS = new Set([
    "2026-01-01", "2026-02-17", "2026-02-18", "2026-02-19",
    "2026-04-03", "2026-04-04", "2026-04-06", "2026-04-07",
    "2026-05-01", "2026-05-25", "2026-06-19", "2026-07-01",
    "2026-09-26", "2026-10-01", "2026-10-19", "2026-12-25", "2026-12-26",
    "2027-01-01", "2027-02-06", "2027-02-08", "2027-02-09",
    "2027-03-26", "2027-03-27", "2027-03-29", "2027-04-05",
    "2027-05-01", "2027-05-13", "2027-06-09", "2027-07-01",
    "2027-09-16", "2027-10-01", "2027-10-08", "2027-12-25", "2027-12-27",
  ]);

  const VEHICLE_CLASSES = [
    { id: "private_car", icon: "🚗", label: "私家車" },
    { id: "motorcycle", icon: "🏍️", label: "電單車" },
    { id: "taxi", icon: "🚕", label: "的士" },
    { id: "goods", icon: "🚚", label: "貨車" },
    { id: "bus", icon: "🚌", label: "巴士" },
  ];

  function isHkHoliday(hktDate) {
    if (hktDate.getDay() === 0) return true;
    const y = hktDate.getFullYear();
    const mo = String(hktDate.getMonth() + 1).padStart(2, "0");
    const da = String(hktDate.getDate()).padStart(2, "0");
    return HK_GENERAL_HOLIDAYS.has(`${y}-${mo}-${da}`);
  }

  function formatHkd(val) {
    const rounded = Math.round(Number(val) * 10) / 10;
    return Number.isInteger(rounded) ? `$${rounded}` : `$${rounded.toFixed(1)}`;
  }

  function minsLeftText(nowMins, targetMins) {
    const diff = targetMins - nowMins;
    if (diff > 0 && diff <= 120) return `（尚餘 ${diff} 分鐘）`;
    return "";
  }

  function calcTaiLamTollDetail(hktDate) {
    const holiday = isHkHoliday(hktDate);
    if (holiday) {
      return {
        toll: 18,
        tier: "offpeak",
        tierLabel: "假日劃一",
        nextNote: "周日及公眾假期全日最低收費",
        tiers: { peak: 45, normal: 30, offpeak: 18 },
      };
    }
    const mins = hktDate.getHours() * 60 + hktDate.getMinutes();
    const m = (h, mm) => h * 60 + mm;
    if (mins <= m(7, 14)) {
      return {
        toll: 18,
        tier: "offpeak",
        tierLabel: "非繁忙",
        nextNote: `07:15 起漸升至繁忙${minsLeftText(mins, m(7, 15))}`,
        tiers: { peak: 45, normal: 30, offpeak: 18 },
      };
    }
    if (mins <= m(7, 40)) {
      const toll = Math.min(45, 19 + Math.floor((mins - m(7, 15)) / 2) * 2);
      return {
        toll,
        tier: "trans_up",
        tierLabel: "過渡升價",
        nextNote: `每 2 分鐘加價，07:41 達繁忙${minsLeftText(mins, m(7, 41))}`,
        tiers: { peak: 45, normal: 30, offpeak: 18 },
      };
    }
    if (mins <= m(9, 44)) {
      return {
        toll: 45,
        tier: "peak",
        tierLabel: "繁忙時段",
        nextNote: `09:45 起漸降至一般${minsLeftText(mins, m(9, 45))}`,
        tiers: { peak: 45, normal: 30, offpeak: 18 },
      };
    }
    if (mins <= m(9, 58)) {
      const toll = Math.max(30, 43 - Math.floor((mins - m(9, 45)) / 2) * 2);
      return {
        toll,
        tier: "trans_down",
        tierLabel: "過渡減價",
        nextNote: `每 2 分鐘減價，09:59 降至一般${minsLeftText(mins, m(9, 59))}`,
        tiers: { peak: 45, normal: 30, offpeak: 18 },
      };
    }
    if (mins <= m(17, 14)) {
      return {
        toll: 30,
        tier: "normal",
        tierLabel: "一般時段",
        nextNote: `17:15 起漸升至繁忙${minsLeftText(mins, m(17, 15))}`,
        tiers: { peak: 45, normal: 30, offpeak: 18 },
      };
    }
    if (mins <= m(17, 28)) {
      const toll = Math.min(45, 31 + Math.floor((mins - m(17, 15)) / 2) * 2);
      return {
        toll,
        tier: "trans_up",
        tierLabel: "過渡升價",
        nextNote: `每 2 分鐘加價，17:29 達繁忙${minsLeftText(mins, m(17, 29))}`,
        tiers: { peak: 45, normal: 30, offpeak: 18 },
      };
    }
    if (mins <= m(18, 59)) {
      return {
        toll: 45,
        tier: "peak",
        tierLabel: "繁忙時段",
        nextNote: `19:00 起漸降至非繁忙${minsLeftText(mins, m(19, 0))}`,
        tiers: { peak: 45, normal: 30, offpeak: 18 },
      };
    }
    if (mins <= m(19, 25)) {
      const toll = Math.max(18, 43 - Math.floor((mins - m(19, 0)) / 2) * 2);
      return {
        toll,
        tier: "trans_down",
        tierLabel: "過渡減價",
        nextNote: `每 2 分鐘減價，19:26 降至非繁忙${minsLeftText(mins, m(19, 26))}`,
        tiers: { peak: 45, normal: 30, offpeak: 18 },
      };
    }
    return {
      toll: 18,
      tier: "offpeak",
      tierLabel: "非繁忙",
      nextNote: "夜間最低非繁忙收費（至明早 07:14）",
      tiers: { peak: 45, normal: 30, offpeak: 18 },
    };
  }

  function calcTaiLamToll(hktDate) {
    const d = calcTaiLamTollDetail(hktDate);
    return { toll: d.toll, label: d.tierLabel };
  }

  function calcHarbourTollDetail(tunnelId, hktDate) {
    // Official HK TD 3-Harbour-Crossing Time-Varying Toll (Private Cars base)
    const isWhc = tunnelId === "whc";
    const peak = isWhc ? 60 : 40;
    const tiers = { peak, normal: 30, offpeak: 20 };
    const mins = hktDate.getHours() * 60 + hktDate.getMinutes();
    const m = (h, mm) => h * 60 + mm;

    if (isHkHoliday(hktDate)) {
      const holTiers = { peak: 25, normal: 25, offpeak: 20, isHoliday: true };
      if (mins <= m(10, 10)) {
        return {
          toll: 20,
          tier: "offpeak",
          tierLabel: "假日非繁忙",
          nextNote: `10:11 起過渡升至假日一般${minsLeftText(mins, m(10, 11))}`,
          tiers: holTiers,
        };
      }
      if (mins <= m(10, 14)) {
        const toll = mins <= m(10, 12) ? 21 : 23;
        return {
          toll,
          tier: "trans_up",
          tierLabel: "過渡升價",
          nextNote: `10:15 升至假日一般${minsLeftText(mins, m(10, 15))}`,
          tiers: holTiers,
        };
      }
      if (mins <= m(19, 14)) {
        return {
          toll: 25,
          tier: "normal",
          tierLabel: "假日一般",
          nextNote: `19:15 起漸降至非繁忙${minsLeftText(mins, m(19, 15))}`,
          tiers: holTiers,
        };
      }
      if (mins <= m(19, 18)) {
        const toll = mins <= m(19, 16) ? 23 : 21;
        return {
          toll,
          tier: "trans_down",
          tierLabel: "過渡減價",
          nextNote: `19:19 降至非繁忙${minsLeftText(mins, m(19, 19))}`,
          tiers: holTiers,
        };
      }
      return {
        toll: 20,
        tier: "offpeak",
        tierLabel: "假日非繁忙",
        nextNote: "假日夜間最低非繁忙收費",
        tiers: holTiers,
      };
    }

    const amPeakStart = isWhc ? m(8, 8) : m(7, 48);
    const amDownEnd = isWhc ? m(10, 43) : m(10, 23);
    const pmPeakStart = isWhc ? m(16, 58) : m(16, 38);
    const pmDownEnd = isWhc ? m(19, 38) : m(19, 18);
    const fmtT = (t) => `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;

    if (mins <= m(7, 29)) {
      return {
        toll: 20,
        tier: "offpeak",
        tierLabel: "非繁忙",
        nextNote: `07:30 起漸升至繁忙${minsLeftText(mins, m(7, 30))}`,
        tiers,
      };
    }
    if (mins < amPeakStart) {
      const toll = Math.min(peak, 20 + (Math.floor((mins - m(7, 30)) / 2) + 1) * 2);
      return {
        toll,
        tier: "trans_up",
        tierLabel: "過渡升價",
        nextNote: `每 2 分鐘加價，${fmtT(amPeakStart)} 達繁忙${minsLeftText(mins, amPeakStart)}`,
        tiers,
      };
    }
    if (mins <= m(10, 14)) {
      return {
        toll: peak,
        tier: "peak",
        tierLabel: "繁忙時段",
        nextNote: `10:15 起漸降至一般${minsLeftText(mins, m(10, 15))}`,
        tiers,
      };
    }
    if (mins < amDownEnd) {
      const toll = Math.max(30, peak - (Math.floor((mins - m(10, 15)) / 2) + 1) * 2);
      return {
        toll,
        tier: "trans_down",
        tierLabel: "過渡減價",
        nextNote: `每 2 分鐘減價，${fmtT(amDownEnd)} 降至一般${minsLeftText(mins, amDownEnd)}`,
        tiers,
      };
    }
    if (mins <= m(16, 29)) {
      return {
        toll: 30,
        tier: "normal",
        tierLabel: "一般時段",
        nextNote: `16:30 起漸升至繁忙${minsLeftText(mins, m(16, 30))}`,
        tiers,
      };
    }
    if (mins < pmPeakStart) {
      const toll = Math.min(peak, 30 + (Math.floor((mins - m(16, 30)) / 2) + 1) * 2);
      return {
        toll,
        tier: "trans_up",
        tierLabel: "過渡升價",
        nextNote: `每 2 分鐘加價，${fmtT(pmPeakStart)} 達繁忙${minsLeftText(mins, pmPeakStart)}`,
        tiers,
      };
    }
    if (mins <= m(18, 59)) {
      return {
        toll: peak,
        tier: "peak",
        tierLabel: "繁忙時段",
        nextNote: `19:00 起漸降至非繁忙${minsLeftText(mins, m(19, 0))}`,
        tiers,
      };
    }
    if (mins < pmDownEnd) {
      const toll = Math.max(20, peak - (Math.floor((mins - m(19, 0)) / 2) + 1) * 2);
      return {
        toll,
        tier: "trans_down",
        tierLabel: "過渡減價",
        nextNote: `每 2 分鐘減價，${fmtT(pmDownEnd)} 降至非繁忙${minsLeftText(mins, pmDownEnd)}`,
        tiers,
      };
    }
    return {
      toll: 20,
      tier: "offpeak",
      tierLabel: "非繁忙",
      nextNote: "夜間最低非繁忙收費（至明早 07:29）",
      tiers,
    };
  }

  function calcHarbourToll(tunnelId, hktDate) {
    return calcHarbourTollDetail(tunnelId, hktDate).toll;
  }

  function getLiveTimeVaryingTolls(hktDate, vehicleType = "private_car") {
    const vType = VEHICLE_CLASSES.some((v) => v.id === vehicleType) ? vehicleType : "private_car";
    const holiday = isHkHoliday(hktDate);
    const tunnels = [
      { id: "whc", name: "西區海底隧道", short: "西隧", kind: "harbour" },
      { id: "cht", name: "紅磡海底隧道", short: "紅隧", kind: "harbour" },
      { id: "ehc", name: "東區海底隧道", short: "東隧", kind: "harbour" },
      { id: "tailam", name: "大欖隧道", short: "大欖", kind: "tailam" },
    ];

    const items = tunnels.map((t) => {
      const base = t.kind === "tailam" ? calcTaiLamTollDetail(hktDate) : calcHarbourTollDetail(t.id, hktDate);
      if (vType === "taxi") {
        const fee = t.kind === "tailam" ? 28 : 25;
        return {
          ...t,
          fee,
          feeText: formatHkd(fee),
          tier: "flat",
          tierLabel: "全日劃一",
          nextNote: "的士不受時段影響，全日劃一收費",
          rangeText: t.kind === "tailam" ? "的士全日 $28" : "三隧的士全日劃一 $25",
        };
      }
      if (vType === "goods" || vType === "bus") {
        const fee = t.kind === "tailam" ? 43 : 50;
        const vName = vType === "goods" ? "貨車" : "巴士／小巴";
        return {
          ...t,
          fee,
          feeText: formatHkd(fee),
          tier: "flat",
          tierLabel: "商用劃一",
          nextNote: `${vName}等商用車不受時段影響，全日劃一`,
          rangeText: t.kind === "tailam" ? "商用車全日 $43" : "三隧商用車全日劃一 $50",
        };
      }

      const mult = vType === "motorcycle" ? 0.4 : 1;
      const fee = Math.round(base.toll * mult * 10) / 10;
      const pPeak = formatHkd(base.tiers.peak * mult);
      const pNorm = formatHkd(base.tiers.normal * mult);
      const pOff = formatHkd(base.tiers.offpeak * mult);
      let rangeText;
      if (t.kind === "tailam" && holiday) {
        rangeText = `周日／公眾假期全日劃一 ${pOff}`;
      } else if (base.tiers.isHoliday) {
        rangeText = `假日一般 ${pNorm} · 假日非繁忙 ${pOff}`;
      } else {
        rangeText = `繁忙 ${pPeak} · 一般 ${pNorm} · 非繁忙 ${pOff}`;
      }
      return {
        ...t,
        fee,
        feeText: formatHkd(fee),
        tier: base.tier,
        tierLabel: base.tierLabel,
        nextNote: base.nextNote,
        rangeText,
      };
    });

    // Overall status dot for topbar pill
    let overallTier = "offpeak";
    if (vType === "taxi" || vType === "goods" || vType === "bus") {
      overallTier = "flat";
    } else if (items.some((x) => x.tier === "peak")) {
      overallTier = "peak";
    } else if (items.some((x) => x.tier === "trans_up")) {
      overallTier = "trans_up";
    } else if (items.some((x) => x.tier === "trans_down")) {
      overallTier = "trans_down";
    } else if (items.some((x) => x.tier === "normal")) {
      overallTier = "normal";
    }

    return {
      vehicleType: vType,
      vehicle: VEHICLE_CLASSES.find((v) => v.id === vType) || VEHICLE_CLASSES[0],
      isHoliday: holiday,
      overallTier,
      items,
    };
  }

  function calcTunnelsToll(tunnels, hktDate, vehicleType = "private_car") {
    const list = Array.isArray(tunnels) ? tunnels : [];
    if (list.length === 0) {
      return { total_hkd: 0, label: "免隧道費 $0", detail: "$0" };
    }
    const vType = VEHICLE_CLASSES.some((v) => v.id === vehicleType) ? vehicleType : "private_car";
    let total = 0;
    const parts = [];
    for (const tid of list) {
      let fee = 0;
      let nm = "";
      if (tid === "tailam") {
        nm = "大欖";
        if (vType === "taxi") fee = 28;
        else if (vType === "goods" || vType === "bus") fee = 43;
        else {
          const base = calcTaiLamToll(hktDate).toll;
          fee = vType === "motorcycle" ? Math.round(base * 0.4 * 10) / 10 : base;
        }
      } else if (tid === "shingmun") {
        nm = "城隧";
        fee = 8;
      } else if (tid === "lionrock") {
        nm = "獅隧";
        fee = 8;
      } else if (tid === "tatescairn") {
        nm = "大老山";
        fee = vType === "motorcycle" ? 15 : vType === "bus" ? 32 : vType === "goods" ? 24 : 20;
      } else if (tid === "tsingsha") {
        nm = "青沙";
        fee = 8;
      } else if (tid === "aberdeen") {
        nm = "香隧";
        fee = 8;
      } else if (tid === "cht" || tid === "ehc" || tid === "whc") {
        nm = tid === "cht" ? "紅隧" : tid === "ehc" ? "東隧" : "西隧";
        if (vType === "taxi") fee = 25;
        else if (vType === "goods" || vType === "bus") fee = 50;
        else {
          const base = calcHarbourToll(tid, hktDate);
          fee = vType === "motorcycle" ? Math.round(base * 0.4 * 10) / 10 : base;
        }
      } else {
        continue;
      }
      total = Math.round((total + fee) * 10) / 10;
      parts.push(`${nm}${formatHkd(fee)}`);
    }
    const totalTxt = formatHkd(total);
    const vObj = vType !== "private_car" ? VEHICLE_CLASSES.find((v) => v.id === vType) : null;
    const vTag = vObj ? `${vObj.icon}` : "";
    const label = parts.length === 1 ? `${vTag}隧道 ${totalTxt}（${parts[0]}）` : `${vTag}隧道 ${totalTxt}（${parts.join("+")}）`;
    return { total_hkd: total, label, detail: totalTxt };
  }

  function haversineM(lat1, lng1, lat2, lng2) {
    const R = 6371000;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function shortenRoadBase(roadTc) {
    let base = String(roadTc || "")
      .replace(/\s*-\s*[東西南北]行.*$/, "")
      .replace(/\(\d+\)\s*$/, "")
      .split("近")[0]
      .trim();
    // Strip trailing English translation when Chinese road name is present (e.g. "彌敦道 Nathan Road" -> "彌敦道")
    const zhPrefix = base.match(/^([\u4e00-\u9fff][\u4e00-\u9fff0-9－\-–—（）()]*)\s+[A-Za-z]/);
    if (zhPrefix && zhPrefix[1]) base = zhPrefix[1].trim();
    return base
      .replace(/^大埔公路[- ]?沙田段.*$/, "沙田大埔道")
      .replace(/^城門隧道公路.*$/, "城隧公路")
      .replace(/^北大嶼山公路.*$/, "北大嶼山")
      .replace(/^青嶼幹線.*$/, "青嶼幹線")
      .replace(/^將軍澳[- ]?藍田隧道.*$/, "將藍隧道")
      .replace(/^將軍澳隧道公路.*$/, "將隧公路")
      .replace(/行車天橋$/, "天橋")
      .slice(0, 8);
  }

  function shortenSpotName(roadTc) {
    return String(roadTc || "")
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
      .replace(/^北大嶼山公路/, "北大嶼山")
      .replace(/^東區走廊/, "東廊")
      .replace(/^觀塘繞道/, "觀繞")
      .replace(/^西九龍公路/, "西九龍")
      .trim();
  }

  function extractFirstUrl(text) {
    const m = String(text || "").match(/https?:\/\/[^\s<>"]+/i);
    return m ? m[0].trim() : "";
  }

  async function fetchWithTimeout(url, ms) {
    const ctrl = new AbortController();
    const tid = setTimeout(() => ctrl.abort(), ms);
    try {
      return await fetch(url, { signal: ctrl.signal });
    } finally {
      clearTimeout(tid);
    }
  }

  // Dedicated Vercel Serverless Function endpoints (Hong Kong hkg1 region)
  const DEFAULT_EXPAND_API = "https://hk-traffic-api.vercel.app/api/expand";
  const DEFAULT_ROUTE_API = "https://hk-traffic-api.vercel.app/api/route";
  const DEFAULT_PARKING_API = "https://hk-traffic-api.vercel.app/api/parking";
  const DEFAULT_CAMERAS_API = "https://hk-traffic-api.vercel.app/api/cameras";
  const DEFAULT_TOILETS_API = "https://hk-traffic-api.vercel.app/api/toilets";

  async function tryExpandShortMapsUrl(shortUrl) {
    const callExpandApi = async (u, bust) => {
      const apiBase = localStorage.getItem("hk_traffic_expand_api") || DEFAULT_EXPAND_API;
      const suffix = bust ? `&cb=${Date.now()}` : "";
      const r = await fetchWithTimeout(`${apiBase}?url=${encodeURIComponent(u)}${suffix}`, 11000);
      if (!r.ok) return null;
      const j = await r.json();
      if (j && j.ok && j.expanded_url && /google\.[^/]+\/maps/i.test(j.expanded_url)) {
        return j.clean_url || j.expanded_url;
      }
      return null;
    };

    const proxies = [
      // 1. Dedicated Hong Kong Vercel Serverless API (with server-side propagation retries)
      (u) => callExpandApi(u, false),
      // 2. Retry once with cache-buster after 900ms (for brand-new Google Maps share links)
      async (u) => {
        await new Promise((r) => setTimeout(r, 900));
        return callExpandApi(u, true);
      },
      // 3. Fallback public proxies
      async (u) => {
        const r = await fetchWithTimeout(`https://api.allorigins.win/get?url=${encodeURIComponent(u)}`, 5000);
        if (!r.ok) return null;
        const j = await r.json();
        if (j?.status?.url && /google\.[^/]+\/maps/i.test(j.status.url)) return j.status.url;
        const body = String(j?.contents || "");
        const m = body.match(/https:\/\/www\.google\.[^"'\s\\]+\/maps\/(?:dir|place)\/[^"'\s\\]+/i);
        return m ? m[0].replace(/&amp;/g, "&") : null;
      },
      async (u) => {
        const r = await fetchWithTimeout(`https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(u)}`, 5000);
        if (!r.ok) return null;
        const body = await r.text();
        const m = body.match(/https:\/\/www\.google\.[^"'\s\\]+\/maps\/(?:dir|place)\/[^"'\s\\]+/i);
        return m ? m[0].replace(/&amp;/g, "&") : null;
      },
    ];
    for (const fn of proxies) {
      try {
        const expanded = await fn(shortUrl);
        if (expanded) return expanded;
      } catch {}
    }
    return null;
  }

  async function geocodeHkPlace(query) {
    const cleanQ = decodeURIComponent(String(query || "").replace(/\+/g, " ")).trim();
    if (!cleanQ) return null;
    const coordM = cleanQ.match(/^(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)$/);
    if (coordM) {
      return { lat: parseFloat(coordM[1]), lng: parseFloat(coordM[2]), label: cleanQ };
    }
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=hk&q=${encodeURIComponent(cleanQ)}`;
    const resp = await fetchWithTimeout(url, 8000);
    if (!resp.ok) return null;
    const arr = await resp.json();
    if (Array.isArray(arr) && arr[0]) {
      return { lat: parseFloat(arr[0].lat), lng: parseFloat(arr[0].lon), label: cleanQ };
    }
    return null;
  }

  async function reverseGeocodeHkSpot(lat, lng, hkCatalog, fallbackLabel) {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat.toFixed(6)}&lon=${lng.toFixed(6)}&zoom=16&accept-language=zh-HK,zh-TW,zh`;
      const resp = await fetchWithTimeout(url, 3200);
      if (resp.ok) {
        const j = await resp.json();
        const a = j && j.address ? j.address : {};
        const pick =
          a.building ||
          a.amenity ||
          a.shop ||
          a.tourism ||
          a.leisure ||
          a.residential ||
          a.neighbourhood ||
          a.village ||
          a.suburb ||
          a.road ||
          a.town ||
          a.city_district ||
          "";
        if (pick) return String(pick).trim().slice(0, 14);
        if (j && j.display_name) {
          const first = String(j.display_name).split(",")[0].trim();
          if (first) return first.slice(0, 14);
        }
      }
    } catch {}
    // Fast local fallback using nearest HK TD detector/CCTV road name
    const dets = (hkCatalog && hkCatalog.detectors) || [];
    let bestD = Infinity;
    let bestName = "";
    for (const d of dets) {
      const dist = haversineM(lat, lng, d[3], d[4]);
      if (dist < bestD) {
        bestD = dist;
        bestName = shortenSpotName(d[1] || "");
      }
    }
    if (bestName && bestD <= 2500) return bestName.slice(0, 12);
    return fallbackLabel;
  }

  async function resolveStopDisplayName(stop, hkCatalog, fallbackLabel) {
    if (!stop) return fallbackLabel;
    const raw = String(stop.label || "").trim();
    const isCoord = !raw || /^-?\d+\.\d+\s*,\s*-?\d+\.\d+$/.test(raw);
    if (!isCoord) {
      const cleaned = raw
        .replace(/,\s*Hong Kong$/i, "")
        .replace(/^香港\s*/, "")
        .replace(/\s*\([^)]*\)\s*$/, "")
        .split(",")[0]
        .trim();
      return (cleaned || raw).slice(0, 14);
    }
    return reverseGeocodeHkSpot(stop.lat, stop.lng, hkCatalog, fallbackLabel);
  }

  function getCurrentHkPosition() {
    return new Promise((resolve) => {
      if (typeof navigator === "undefined" || !navigator.geolocation) {
        resolve(null);
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos?.coords?.latitude;
          const lng = pos?.coords?.longitude;
          if (typeof lat === "number" && typeof lng === "number" && lat >= 22.12 && lat <= 22.58 && lng >= 113.8 && lng <= 114.48) {
            resolve({ lat, lng, label: "現時位置" });
          } else {
            resolve(null);
          }
        },
        () => resolve(null),
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
      );
    });
  }

  async function parseSinglePlaceFromMapsUrl(fullUrl, options = {}) {
    let label = "";
    const placeMatch = fullUrl.match(/\/maps\/place\/([^/?#]+)/i);
    if (placeMatch && placeMatch[1]) {
      try {
        label = decodeURIComponent(placeMatch[1].replace(/\+/g, " ")).trim();
      } catch {
        label = placeMatch[1].replace(/\+/g, " ").trim();
      }
    }
    if (!label && options.sharedTitle) {
      label = String(options.sharedTitle).replace(/\s*[-–|]\s*Google.*$/i, "").trim();
    }
    if (!label && options.sharedText) {
      const firstLine = String(options.sharedText)
        .split(/\r?\n/)
        .map((s) => s.trim())
        .find((s) => s && !/^https?:\/\//i.test(s));
      if (firstLine) label = firstLine.replace(/\s*https?:\/\/\S+/g, "").trim();
    }

    let lat = null;
    let lng = null;
    const pinM = fullUrl.match(/!8m2!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || fullUrl.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
    if (pinM) {
      lat = parseFloat(pinM[1]);
      lng = parseFloat(pinM[2]);
    }
    if (lat == null || lng == null) {
      try {
        const u = new URL(fullUrl);
        const qParam = u.searchParams.get("q") || u.searchParams.get("query") || u.searchParams.get("ll") || "";
        const qll = qParam.match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
        if (qll) {
          lat = parseFloat(qll[1]);
          lng = parseFloat(qll[2]);
        } else if (!label && qParam && !/^https?:\/\//i.test(qParam)) {
          label = qParam.trim();
        }
      } catch {}
    }
    if (lat == null || lng == null) {
      const atM = fullUrl.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
      if (atM) {
        lat = parseFloat(atM[1]);
        lng = parseFloat(atM[2]);
      }
    }
    if ((lat == null || lng == null) && label) {
      const geo = await geocodeHkPlace(label);
      if (geo) {
        lat = geo.lat;
        lng = geo.lng;
      }
    }
    if (typeof lat === "number" && typeof lng === "number" && lat >= 22.12 && lat <= 22.58 && lng >= 113.8 && lng <= 114.48) {
      return { lat, lng, label: label || `${lat.toFixed(5)},${lng.toFixed(5)}` };
    }
    return null;
  }

  async function expandAndParseMapsUrl(rawInput, onStatus, options = {}) {
    const urlStr = extractFirstUrl(rawInput);
    if (!urlStr) {
      throw Object.assign(new Error("請貼上有效的 Google Maps 分享連結"), { code: "NO_URL" });
    }

    const isShortLink = /maps\.app\.goo\.gl|goo\.gl\/maps/i.test(urlStr);
    let fullUrl = urlStr;
    if (isShortLink) {
      if (onStatus) onStatus("正在展開 Google Maps 短連結...");
      const expanded = await tryExpandShortMapsUrl(urlStr);
      if (!expanded) {
        const err = new Error("短連結受瀏覽器安全限制未能自動展開，請按下方按鈕展開並複製網址貼上。");
        err.code = "SHORT_LINK_NEEDS_EXPAND";
        err.shortUrl = urlStr;
        throw err;
      }
      fullUrl = expanded;
    }

    // Keep Google Maps's exact expanded /maps/dir/.../data=... URL verbatim (preserving Place IDs, exact user pins, & !2b1 avoid tolls!)
    // Never rewrite into ?api=1 or use maps.app.goo.gl inside Android intent (which falls back to Google Maps Go).
    let cleanUrl = fullUrl;
    try {
      const parsed = new URL(fullUrl);
      if (/\/maps\/dir\//i.test(parsed.pathname)) {
        cleanUrl = `${parsed.origin}${parsed.pathname}`;
      }
    } catch {}

    const avoidTolls = /!2b1/.test(fullUrl) || /avoid=tolls/i.test(fullUrl);
    const stops = [];

    // Format A: /maps/dir/stop1/stop2/.../data=...
    const dirMatch = fullUrl.match(/\/maps\/dir\/([^?]+)/i);
    if (dirMatch) {
      const rawSegs = dirMatch[1].split("/").filter((s) => s && !s.startsWith("@") && !s.startsWith("data="));
      const dataPart = (fullUrl.match(/\/data=([^?]+)/i) || [])[1] || "";
      // Extract !8m2!3dLAT!4dLNG coordinates inside data=
      const dataCoords = [];
      const reCoord = /!8m2!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/g;
      let cm;
      while ((cm = reCoord.exec(dataPart)) !== null) {
        dataCoords.push({ lat: parseFloat(cm[1]), lng: parseFloat(cm[2]) });
      }
      let dataIdx = 0;
      for (const seg of rawSegs) {
        const dec = decodeURIComponent(seg.replace(/\+/g, " ")).trim();
        const ll = dec.match(/^(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)$/);
        if (ll) {
          stops.push({ lat: parseFloat(ll[1]), lng: parseFloat(ll[2]), label: dec });
        } else if (dataIdx < dataCoords.length) {
          stops.push({ ...dataCoords[dataIdx], label: dec });
          dataIdx += 1;
        } else {
          if (onStatus) onStatus(`正在定位「${dec}」...`);
          const geo = await geocodeHkPlace(dec);
          if (geo) stops.push(geo);
        }
      }
    } else {
      // Format B: ?api=1&origin=...&destination=...&waypoints=...
      try {
        const u = new URL(fullUrl);
        const orig = u.searchParams.get("origin") || u.searchParams.get("saddr");
        const dest = u.searchParams.get("destination") || u.searchParams.get("daddr");
        const wps = (u.searchParams.get("waypoints") || "").split("|").filter(Boolean);
        const seq = [orig, ...wps, dest].filter(Boolean);
        for (const item of seq) {
          if (onStatus) onStatus(`正在定位「${item}」...`);
          const geo = await geocodeHkPlace(item);
          if (geo) stops.push(geo);
        }
      } catch {}
    }

    // Filter to valid Hong Kong bounding box
    const hkStops = stops.filter((s) => s.lat >= 22.12 && s.lat <= 22.58 && s.lng >= 113.8 && s.lng <= 114.48);
    if (hkStops.length < 2) {
      // Format C: Shared single Google Maps place -> auto-use live HK GPS as Origin!
      const singleDest = await parseSinglePlaceFromMapsUrl(fullUrl, options);
      if (singleDest) {
        if (onStatus) onStatus(`📍 已收到目的地「${singleDest.label.slice(0, 14)}」，正在取得你嘅實時 GPS 位置...`);
        const gpsOrig = await getCurrentHkPosition();
        if (!gpsOrig) {
          throw Object.assign(
            new Error(`📍 已收到目的地「${singleDest.label.slice(0, 14)}」，但未能取得手機 GPS 定位。請開啟定位權限後再按「即睇路況」，或喺 Google Maps 先按「路線」再分享。`),
            { code: "GPS_REQUIRED" }
          );
        }
        const navUrl = `https://www.google.com/maps/dir/?api=1&destination=${singleDest.lat.toFixed(6)},${singleDest.lng.toFixed(6)}&travelmode=driving`;
        return { cleanUrl: navUrl, avoidTolls: false, stops: [gpsOrig, singleDest], isSinglePlace: true };
      }
      throw Object.assign(new Error("未能從連結解析起點與終點（請確認係香港地區嘅 Google Maps 路線或地點分享連結）"), {
        code: "PARSE_FAILED",
      });
    }

    return { cleanUrl, avoidTolls, stops: hkStops };
  }

  async function traceDrivingRoute(stops, avoidTolls, onStatus) {
    if (onStatus) onStatus(avoidTolls ? "正在追蹤香港免收費實際行車路徑..." : "正在追蹤香港實際行車路徑...");
    const stopsParam = stops.map((s) => `${s.lat.toFixed(6)},${s.lng.toFixed(6)}`).join(";");

    // 1. Primary: Our Hong Kong Vercel Valhalla API (strictly honours avoid_tolls / !2b1!)
    try {
      const apiUrl = `${DEFAULT_ROUTE_API}?avoid_tolls=${avoidTolls ? "1" : "0"}&stops=${encodeURIComponent(stopsParam)}`;
      const resp = await fetchWithTimeout(apiUrl, 12000);
      if (resp.ok) {
        const json = await resp.json();
        if (json && json.ok && Array.isArray(json.polyline) && json.polyline.length >= 2) {
          return {
            engine: json.engine || "valhalla",
            polyline: json.polyline,
            distance_km: json.distance_km,
            baseline_minutes: json.baseline_minutes,
            stepRoads: Array.isArray(json.step_roads) ? json.step_roads : [],
          };
        }
      }
    } catch {}

    // 2. Fallback: public OSRM
    const coordStr = stops.map((s) => `${s.lng.toFixed(6)},${s.lat.toFixed(6)}`).join(";");
    const url = `https://router.project-osrm.org/route/v1/driving/${coordStr}?overview=full&geometries=geojson&steps=true`;
    try {
      const resp = await fetchWithTimeout(url, 10000);
      if (!resp.ok) throw new Error(`OSRM HTTP ${resp.status}`);
      const json = await resp.json();
      const rt = json?.routes?.[0];
      if (!rt || !rt.geometry?.coordinates?.length) throw new Error("Empty OSRM route");
      const polyline = rt.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
      const stepRoads = [];
      for (const leg of rt.legs || []) {
        for (const st of leg.steps || []) {
          const nm = (st.name || "").trim();
          if (nm && !stepRoads.includes(nm)) stepRoads.push(nm);
        }
      }
      return {
        engine: "osrm",
        polyline,
        distance_km: Math.round((rt.distance / 1000) * 10) / 10,
        baseline_minutes: Math.max(5, Math.round(rt.duration / 60)),
        stepRoads,
      };
    } catch {
      const poly = [];
      let totalM = 0;
      for (let i = 0; i < stops.length - 1; i++) {
        const a = stops[i];
        const b = stops[i + 1];
        const segM = haversineM(a.lat, a.lng, b.lat, b.lng);
        totalM += segM;
        const steps = Math.max(5, Math.ceil(segM / 200));
        for (let k = 0; k < steps; k++) {
          const t = k / steps;
          poly.push([a.lat + (b.lat - a.lat) * t, a.lng + (b.lng - a.lng) * t]);
        }
      }
      poly.push([stops[stops.length - 1].lat, stops[stops.length - 1].lng]);
      return {
        engine: "fallback",
        polyline: poly,
        distance_km: Math.round((totalM / 1000) * 10) / 10,
        baseline_minutes: Math.max(8, Math.round(totalM / 1000 / 0.85)),
        stepRoads: [],
      };
    }
  }

  // Free Kowloon <-> Sha Tin crossing over the ridge (大埔公路琵琶山／沙田嶺段, $0, no tunnel).
  // The server's toll-free query blocks it (tunnel exclusion zones overlap the road), so probe it explicitly.
  const TAI_PO_ROAD_FREE_WP = [22.362, 114.162];

  function needsKowloonRidgeFreeProbe(a, b) {
    const south = (p) => p.lat < 22.345 && p.lat > 22.27 && p.lng > 114.12 && p.lng < 114.25; // Kowloon side
    const north = (p) => p.lat > 22.365 && p.lng > 114.05 && p.lng < 114.30; // Sha Tin / Tai Po / North
    return (south(a) && north(b)) || (north(a) && south(b));
  }

  async function traceAlternativeRoutes(origStop, destStop) {
    if (!origStop || !destStop) return [];
    const stopsParam = `${origStop.lat.toFixed(6)},${origStop.lng.toFixed(6)};${destStop.lat.toFixed(6)},${destStop.lng.toFixed(6)}`;
    const mapRoutes = (json, forceFree) =>
      (json && json.ok && Array.isArray(json.routes) ? json.routes : [])
        .filter((r) => Array.isArray(r.polyline) && r.polyline.length >= 2)
        .map((r) => ({
          engine: json.engine || "valhalla",
          polyline: r.polyline,
          distance_km: Number(r.distance_km) || 0,
          baseline_minutes: Number(r.baseline_minutes) || 15,
          stepRoads: Array.isArray(r.step_roads) ? r.step_roads : [],
          avoidTolls: forceFree || !!r.avoid_tolls,
        }));
    const mainP = (async () => {
      try {
        const resp = await fetchWithTimeout(`${DEFAULT_ROUTE_API}?alternatives=1&stops=${encodeURIComponent(stopsParam)}`, 13000);
        if (!resp.ok) return [];
        return mapRoutes(await resp.json(), false);
      } catch {
        return [];
      }
    })();
    const probeP = (async () => {
      if (!needsKowloonRidgeFreeProbe(origStop, destStop)) return [];
      try {
        const viaParam = `${origStop.lat.toFixed(6)},${origStop.lng.toFixed(6)};${TAI_PO_ROAD_FREE_WP[0]},${TAI_PO_ROAD_FREE_WP[1]};${destStop.lat.toFixed(6)},${destStop.lng.toFixed(6)}`;
        const resp = await fetchWithTimeout(`${DEFAULT_ROUTE_API}?stops=${encodeURIComponent(viaParam)}`, 13000);
        if (!resp.ok) return [];
        const json = await resp.json();
        if (!json || !Array.isArray(json.polyline) || json.polyline.length < 2) return [];
        // Only keep it if the geometry is truly toll-free (no toll-tunnel bore on the line)
        if (detectTunnelsFromPolyline(json.polyline).length > 0) return [];
        return [{
          engine: json.engine || "valhalla",
          polyline: json.polyline,
          distance_km: Number(json.distance_km) || 0,
          baseline_minutes: Number(json.baseline_minutes) || 15,
          stepRoads: Array.isArray(json.step_roads) ? json.step_roads : [],
          avoidTolls: true,
        }];
      } catch {
        return [];
      }
    })();
    const [mainRoutes, probeRoutes] = await Promise.all([mainP, probeP]);
    return [...probeRoutes, ...mainRoutes];
  }

  function calcPolylineOverlapRatio(polyA, polyB) {
    if (!Array.isArray(polyA) || polyA.length < 2 || !Array.isArray(polyB) || polyB.length < 2) return 0;
    const idxA = buildPolylineIndex(polyA);
    const idxB = buildPolylineIndex(polyB);
    if (idxA.totalM <= 0 || idxB.totalM <= 0) return 0;
    const SAMPLES = 24;
    const sampleRatio = (srcIdx, dstIdx) => {
      let near = 0;
      for (let i = 1; i <= SAMPLES; i++) {
        const frac = i / (SAMPLES + 1);
        const pt = pointAtProgM(srcIdx, srcIdx.totalM * frac);
        if (!pt) continue;
        const proj = projectPoint(pt[0], pt[1], dstIdx);
        if (proj.distM <= 260) near += 1;
      }
      return near / SAMPLES;
    };
    return Math.max(sampleRatio(idxA, idxB), sampleRatio(idxB, idxA));
  }

  function detectTunnelsFromPolyline(idx) {
    if (Array.isArray(idx)) idx = idx.length >= 2 ? buildPolylineIndex(idx) : null;
    if (!idx || !Array.isArray(idx.segs) || !idx.segs.length) return [];
    const hits = [];
    for (const tb of HK_TUNNEL_BORES) {
      let bestProj = null;
      for (const [bLat, bLng] of tb.pts) {
        const proj = projectPoint(bLat, bLng, idx);
        if (proj.distM <= tb.r) {
          if (!bestProj || proj.distM < bestProj.distM) bestProj = proj;
        }
      }
      if (bestProj) {
        hits.push({ id: tb.id, progM: bestProj.progM, distM: bestProj.distM });
      }
    }
    hits.sort((a, b) => a.progM - b.progM);
    return hits;
  }

  function vertexAtProgM(idx, progM) {
    const poly = idx && idx.poly;
    const cumM = idx && idx.cumM;
    if (!Array.isArray(poly) || !poly.length || !Array.isArray(cumM)) return null;
    let bestI = 0;
    let bestDiff = Infinity;
    for (let i = 0; i < cumM.length; i++) {
      const diff = Math.abs(cumM[i] - progM);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestI = i;
      }
    }
    return { lat: poly[bestI][0], lng: poly[bestI][1], progM: cumM[bestI] };
  }

  function isStraightExpressway(idx, progM) {
    const p0 = pointAtProgM(idx, Math.max(0, progM - 120));
    const p1 = pointAtProgM(idx, progM);
    const p2 = pointAtProgM(idx, Math.min(idx.totalM, progM + 120));
    if (!p0 || !p1 || !p2) return false;
    const cosL = Math.cos((p1[0] * Math.PI) / 180);
    const v1x = (p1[1] - p0[1]) * cosL;
    const v1y = p1[0] - p0[0];
    const v2x = (p2[1] - p1[1]) * cosL;
    const v2y = p2[0] - p1[0];
    const n1 = Math.hypot(v1x, v1y);
    const n2 = Math.hypot(v2x, v2y);
    if (n1 < 1e-6 || n2 < 1e-6) return false;
    return (v1x * v2x + v1y * v2y) / (n1 * n2) >= 0.88;
  }

  function minDistToOtherPoly(lat, lng, otherPoly) {
    if (!Array.isArray(otherPoly) || !otherPoly.length) return 99999;
    const step = Math.max(1, Math.floor(otherPoly.length / 80));
    let best = 99999;
    for (let i = 0; i < otherPoly.length; i += step) {
      const d = haversineM(lat, lng, otherPoly[i][0], otherPoly[i][1]);
      if (d < best) best = d;
    }
    const last = otherPoly[otherPoly.length - 1];
    const dLast = haversineM(lat, lng, last[0], last[1]);
    return dLast < best ? dLast : best;
  }

  // 100% OPEN-AIR toll plazas for all 9 Hong Kong toll tunnels!
  // NEVER pass underground mountain-bore coordinates into Google Maps waypoints= (Google Maps snaps
  // coordinates under Lion Rock / Tai Lam / Aberdeen mountain to hiking peaks like 標高點 358!).
  // Every plaza below is flat open-air highway sky and snaps to the exact driving carriageway of polyline.
  const HK_TUNNEL_OPEN_PLAZAS = {
    tailam: [22.4168, 114.0637],     // 青朗公路大欖隧道收費廣場 (open air)
    shingmun: [22.3808, 114.167],    // 城門隧道公路沙田收費廣場 (open air)
    lionrock: [22.3593, 114.1752],   // 獅子山隧道公路沙田收費廣場 (open air, 900m north of Lion Rock Peak)
    tatescairn: [22.3783, 114.2108], // 大老山公路沙田收費廣場 (open air, 2km north of Tate's Cairn Peak)
    tsingsha: [22.36002, 114.16346], // 青沙公路沙田嶺收費廣場 (open air between bores)
    aberdeen: [22.2506, 114.17757],  // 香港仔隧道黃竹坑收費廣場 (open air, 1.4km south of Mt Nicholson)
    whc: [22.3036, 114.1586],        // 西區海底隧道九龍收費廣場 (open air motorway, north of WKCD)
    cht: [22.303, 114.181],          // 紅磡海底隧道九龍收費廣場 (open air motorway, north of Salisbury Rd)
    ehc: [22.3002, 114.2328],        // 東區海底隧道藍田收費廣場 (open air motorway, clear of ventilation bldg)
  };

  // All 18 Hong Kong mountain & underwater tunnel exclusion zones (9 toll + 9 free tunnels) + major viaducts!
  // Ensures NO corridor waypoint ever lands on a mountain peak, hilltop park, or underneath an elevated bridge/viaduct!
  const HK_TUNNEL_BORE_EXCLUSIONS = [
    [22.39731, 114.06112, 1300], // Tai Lam mountain bore
    [22.37853, 114.15767, 900],  // Shing Mun mountain bore
    [22.35156, 114.17741, 750],  // Lion Rock mountain bore
    [22.36069, 114.2111, 1350],  // Tate's Cairn mountain bore
    [22.3495, 114.15603, 800],   // Eagle's Nest mountain bore
    [22.26247, 114.18052, 900],  // Aberdeen mountain bore
    [22.2954, 114.15142, 700],   // WHC underwater bore
    [22.29181, 114.182, 700],    // CHT underwater bore
    [22.29439, 114.22144, 800],  // EHC underwater bore
    // Major FREE Hong Kong tunnels & high viaducts (prevent hilltop park / under-bridge street snapping!)
    [22.345, 114.0985, 950],     // Cheung Tsing Tunnel (Tsing Yi)
    [22.337, 114.093, 850],      // Nam Wan Tunnel (Tsing Yi)
    [22.3235, 114.1225, 1300],   // Stonecutters Bridge viaduct
    [22.3375, 114.1115, 750],    // Tsing Yi South Bridge viaduct
    [22.3325, 114.146, 650],     // West Kowloon Hwy elevated section
    [22.3465, 113.949, 2200],    // Tuen Mun-Chek Lap Kok Tunnel
    [22.49, 114.165, 2200],      // Lung Shan Tunnel
    [22.3175, 114.247, 750],     // Tseung Kwan O Tunnel
    [22.303, 114.242, 1100],     // Tseung Kwan O - Lam Tin Tunnel
    [22.323, 114.1985, 750],     // Kai Tak Tunnel
    [22.2905, 113.9305, 700],    // Scenic Hill Tunnel
    [22.2845, 114.178, 1350],    // Central-Wan Chai Bypass Tunnel
  ];

  function isInsideTunnelBore(lat, lng) {
    for (const [bLat, bLng, rM] of HK_TUNNEL_BORE_EXCLUSIONS) {
      if (haversineM(lat, lng, bLat, bLng) < rM) return true;
    }
    return false;
  }

  function buildAlternativeGmapsUrl(origStop, destStop, polyline, avoidTolls, isLiveOrigin, opts = {}) {
    const destStr = `${destStop.lat.toFixed(6)},${destStop.lng.toFixed(6)}`;
    const params = [`api=1`, `destination=${destStr}`, `travelmode=driving`];
    if (!isLiveOrigin && origStop) {
      params.splice(1, 0, `origin=${origStop.lat.toFixed(6)},${origStop.lng.toFixed(6)}`);
    }

    const waypoints = [];
    if (Array.isArray(polyline) && polyline.length >= 4) {
      const idx = buildPolylineIndex(polyline);
      const tunnelHits = detectTunnelsFromPolyline(idx);
      const otherPolys = (Array.isArray(opts.otherPolys) ? opts.otherPolys : []).filter(
        (p) => Array.isArray(p) && p.length >= 2
      );

      // 1. For each detected toll tunnel, snap its 100% OPEN-AIR toll plaza onto the exact driving carriageway vertex
      //    (ZERO mountain peaks, ZERO underwater coordinates, exact southbound/northbound lane!).
      for (const th of tunnelHits) {
        const plaza = HK_TUNNEL_OPEN_PLAZAS[th.id];
        if (!plaza) continue;
        const proj = projectPoint(plaza[0], plaza[1], idx);
        if (proj.distM > 650) continue;
        const v = vertexAtProgM(idx, proj.progM);
        if (v && !waypoints.some((w) => Math.abs(w.progM - v.progM) < 1600)) {
          waypoints.push(v);
        }
        if (waypoints.length >= 2) break;
      }

      // 2. Add at most 1 open-air expressway corridor waypoint ONLY when waypoints.length < 2:
      //    - If 2 toll tunnels are already locked (e.g. Tsing Sha + WHC), do NOT add a 3rd flyover waypoint!
      //    - Required when FREE route (0 tunnels) OR sharing tunnels with another route
      //    - Also added on long trips (>= 22km) when approach highway diverges >= 3000m (e.g. San Tin/Tolo -> Lion Rock).
      if (waypoints.length < 2 && idx.totalM > 3000) {
        const detsById = opts.detCoordById || null;
        const ordDets = Array.isArray(opts.orderedDetectors) ? opts.orderedDetectors : [];
        let bestWp = null;
        let bestDist = -1;

        const evalProg = (progM) => {
          const frac = progM / idx.totalM;
          if (frac < 0.14 || frac > 0.86) return;
          if (waypoints.some((w) => Math.abs(w.progM - progM) < 3500)) return;
          if (!isStraightExpressway(idx, progM)) return;
          const v = vertexAtProgM(idx, progM);
          if (!v || isInsideTunnelBore(v.lat, v.lng)) return;
          let minOtherD = 99999;
          for (const op of otherPolys) {
            const d = minDistToOtherPoly(v.lat, v.lng, op);
            if (d < minOtherD) minOtherD = d;
          }
          if (otherPolys.length === 0) minOtherD = 1000 - Math.abs(frac - 0.5) * 1000;
          if (minOtherD > bestDist) {
            bestDist = minOtherD;
            bestWp = v;
          }
        };

        if (detsById && ordDets.length > 0) {
          const stepD = Math.max(1, Math.floor(ordDets.length / 16));
          for (let i = 0; i < ordDets.length; i += stepD) {
            const coord = detsById.get(ordDets[i][0]);
            if (!coord) continue;
            const proj = projectPoint(coord[0], coord[1], idx);
            if (proj.distM <= 120) evalProg(proj.progM);
          }
        }
        for (let k = 2; k <= 10; k++) {
          evalProg(idx.totalM * (k / 12));
        }

        const mustAdd = waypoints.length === 0 || opts.sharesTunnelsWithOther;
        const allowLongDiverge = waypoints.length === 1 && idx.totalM >= 22000;
        const threshold = mustAdd ? 300 : 3000;
        if (bestWp && (mustAdd || allowLongDiverge) && (otherPolys.length === 0 || bestDist >= threshold)) {
          waypoints.push(bestWp);
        }
      }
    }

    waypoints.sort((a, b) => a.progM - b.progM);
    if (waypoints.length > 0) {
      params.push(`waypoints=${waypoints.map((w) => `${w.lat.toFixed(6)},${w.lng.toFixed(6)}`).join("%7C")}`);
    }
    if (avoidTolls) params.push("avoid=tolls");
    return `https://www.google.com/maps/dir/?${params.join("&")}`;
  }

  function buildPolylineIndex(polyline) {
    const cumM = [0];
    const segs = [];
    for (let i = 0; i < polyline.length - 1; i++) {
      const [lat1, lng1] = polyline[i];
      const [lat2, lng2] = polyline[i + 1];
      const lenM = haversineM(lat1, lng1, lat2, lng2);
      const cosLat = Math.cos(((lat1 + lat2) * 0.5 * Math.PI) / 180);
      const dx = (lng2 - lng1) * cosLat;
      const dy = lat2 - lat1;
      const norm = Math.hypot(dx, dy) || 1;
      segs.push({
        lat1,
        lng1,
        lat2,
        lng2,
        cosLat,
        lenM,
        startM: cumM[i],
        ux: dx / norm,
        uy: dy / norm,
      });
      cumM.push(cumM[i] + lenM);
    }
    return { poly: polyline, cumM, segs, totalM: cumM[cumM.length - 1] || 1 };
  }

  function projectPoint(lat, lng, idx) {
    let bestDistM = Infinity;
    let bestProgM = 0;
    let bestUx = 0;
    let bestUy = 0;
    for (const s of idx.segs) {
      // Quick bounding box reject (~0.004 deg ≈ 440m)
      const minLa = Math.min(s.lat1, s.lat2) - 0.004;
      const maxLa = Math.max(s.lat1, s.lat2) + 0.004;
      const minLo = Math.min(s.lng1, s.lng2) - 0.004;
      const maxLo = Math.max(s.lng1, s.lng2) + 0.004;
      if (lat < minLa || lat > maxLa || lng < minLo || lng > maxLo) continue;

      const ax = (lng - s.lng1) * s.cosLat;
      const ay = lat - s.lat1;
      const bx = (s.lng2 - s.lng1) * s.cosLat;
      const by = s.lat2 - s.lat1;
      const bLen2 = bx * bx + by * by;
      const t = bLen2 > 0 ? Math.max(0, Math.min(1, (ax * bx + ay * by) / bLen2)) : 0;
      const px = s.lng1 + (s.lng2 - s.lng1) * t;
      const py = s.lat1 + (s.lat2 - s.lat1) * t;
      const dM = haversineM(lat, lng, py, px);
      if (dM < bestDistM) {
        bestDistM = dM;
        bestProgM = s.startM + s.lenM * t;
        bestUx = s.ux;
        bestUy = s.uy;
      }
    }
    return { distM: bestDistM, progM: bestProgM, ux: bestUx, uy: bestUy };
  }

  function compileCustomRoute(hkCatalog, traced, meta) {
    const idx = buildPolylineIndex(traced.polyline);
    const detectors = Array.isArray(hkCatalog?.detectors) ? hkCatalog.detectors : [];
    const cctvs = Array.isArray(hkCatalog?.cctvs) ? hkCatalog.cctvs : [];

    // 1. Strict on-route same-direction HK TD speed detector matching (tight 85m corridor + dot >= 0.40,
    //    eliminating parallel roads & opposite-direction/return-trip detectors just like YL->TW!)
    const detById = {};
    const matchedDets = [];
    for (const d of detectors) {
      const [did, roadClean, bcode, lat, lng, hasCctv] = d;
      detById[did] = d;
      const proj = projectPoint(lat, lng, idx);
      if (proj.distM > 85) continue;
      if (bcode && BOUND_VECS[bcode]) {
        const [bx, by] = BOUND_VECS[bcode];
        const dot = bx * proj.ux + by * proj.uy;
        if (dot < 0.4) continue; // Strictly same driving direction!
      }
      matchedDets.push({
        did,
        roadClean,
        roadBase: shortenRoadBase(roadClean),
        lat,
        lng,
        hasCctv: !!hasCctv,
        progM: proj.progM,
      });
    }
    matchedDets.sort((a, b) => a.progM - b.progM);

    // 2. Group matched detectors into 4 representative sequential road segments (merging contiguous runs by road name!)
    const segmentsDef = [];
    if (matchedDets.length > 0) {
      const runs = [];
      for (const item of matchedDets) {
        const last = runs[runs.length - 1];
        if (last && last.label === item.roadBase) {
          last.items.push(item);
        } else {
          runs.push({ label: item.roadBase, items: [item] });
        }
      }
      // Merge smallest adjacent runs until <= 4 distinct representative highway segments remain
      while (runs.length > 4) {
        let minIdx = 0;
        for (let i = 1; i < runs.length; i++) {
          if (runs[i].items.length < runs[minIdx].items.length) minIdx = i;
        }
        if (minIdx === 0) {
          runs[1].items = [...runs[0].items, ...runs[1].items];
          runs.splice(0, 1);
        } else if (minIdx === runs.length - 1) {
          runs[minIdx - 1].items = [...runs[minIdx - 1].items, ...runs[minIdx].items];
          runs.splice(minIdx, 1);
        } else {
          const leftLen = runs[minIdx - 1].items.length;
          const rightLen = runs[minIdx + 1].items.length;
          if (leftLen <= rightLen) {
            runs[minIdx - 1].items = [...runs[minIdx - 1].items, ...runs[minIdx].items];
          } else {
            runs[minIdx + 1].items = [...runs[minIdx].items, ...runs[minIdx + 1].items];
          }
          runs.splice(minIdx, 1);
        }
      }
      for (const run of runs) {
        const counts = {};
        for (const it of run.items) counts[it.roadBase] = (counts[it.roadBase] || 0) + 1;
        const domLabel = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || run.label;
        segmentsDef.push({
          label: domLabel,
          det_ids: run.items.map((x) => x.did),
        });
      }
    }

    // 3. Pick 8-12 representative evenly-spaced ON-ROUTE CCTVs (tight 130m overhead / 80m gantry,
    //    strongly preferring wide-angle overhead cameras, ordered strictly Start -> Dest!)
    const candCams = [];
    for (const c of cctvs) {
      const [key, desc, lat, lng, isOverhead] = c;
      const maxDist = isOverhead ? 130 : 80;
      const proj = projectPoint(lat, lng, idx);
      if (proj.distM > maxDist) continue;
      if (!isOverhead && detById[key]) {
        const bcode = detById[key][2];
        if (bcode && BOUND_VECS[bcode]) {
          const [bx, by] = BOUND_VECS[bcode];
          if (bx * proj.ux + by * proj.uy < 0.4) continue;
        }
      }
      candCams.push({ key, desc, lat, lng, isOverhead: !!isOverhead, progM: proj.progM, distM: proj.distM });
    }
    candCams.sort((a, b) => a.progM - b.progM);

    const targetCamCount = Math.max(6, Math.min(12, Math.round(traced.distance_km / 2.6)));
    const curatedCameras = [];
    if (candCams.length > 0) {
      const bucketSize = idx.totalM / targetCamCount;
      const usedKeys = new Set();
      for (let b = 0; b < targetCamCount; b++) {
        const lo = b * bucketSize;
        const hi = (b + 1) * bucketSize;
        const center = (lo + hi) * 0.5;
        const inBucket = candCams.filter((c) => c.progM >= lo && c.progM <= hi && !usedKeys.has(c.key));
        if (!inBucket.length) continue;
        inBucket.sort((a, b2) => {
          if (a.isOverhead !== b2.isOverhead) return a.isOverhead ? -1 : 1;
          return Math.abs(a.progM - center) - Math.abs(b2.progM - center);
        });
        const pick = inBucket[0];
        usedKeys.add(pick.key);
        let nearDetId = "";
        let nearDist = 1200;
        for (const md of matchedDets) {
          const dm = haversineM(pick.lat, pick.lng, md.lat, md.lng);
          if (dm < nearDist) {
            nearDist = dm;
            nearDetId = md.did;
          }
        }
        const numPrefix = CIRCLED[curatedCameras.length] || `${curatedCameras.length + 1}.`;
        curatedCameras.push({
          key: pick.key,
          label: `${numPrefix} ${shortenSpotName(pick.desc).slice(0, 10)}`,
          near_det_id: nearDetId,
        });
      }
    }

    // 4. Detect actual Hong Kong toll tunnels geometrically from the traced polyline (100% accurate for all 9 HK toll tunnels!).
    // Symmetrical universal rule (HK only tolls those 9 tunnels):
    // - Uses ANY toll tunnel (tunnels.length > 0) -> ALWAYS allow tolls (!2b0)
    // - Uses ZERO toll tunnels (tunnels.length === 0) -> ALWAYS avoid tolls (!2b1)
    const polyTunnels = detectTunnelsFromPolyline(idx).map((t) => t.id);
    const tunnels =
      traced.engine !== "fallback" && Array.isArray(traced.polyline) && traced.polyline.length >= 2
        ? polyTunnels
        : detectTunnelsFromText([...(traced.stepRoads || []), ...matchedDets.map((d) => d.roadClean)].join(" "), meta.customName || "");
    const effectiveAvoidTolls = tunnels.length === 0;
    const finalGmapsUrl = enforceGoogleMapsTollFlag(meta.cleanUrl, effectiveAvoidTolls);

    // Detect suspicious U-turn / out-of-order intermediate stop (e.g., distance > 2.3x straight line & > 45km)
    const pStart = traced.polyline[0];
    const pEnd = traced.polyline[traced.polyline.length - 1];
    const directKm = pStart && pEnd ? haversineM(pStart[0], pStart[1], pEnd[0], pEnd[1]) / 1000 : 10;
    const loopWarning =
      traced.distance_km > 45 && directKm > 2 && traced.distance_km / directKm > 2.3
        ? `⚠️ 偵測到呢條 Google Maps 連結實際行車距離達 ${traced.distance_km} km（起終點直線僅 ${directKm.toFixed(1)} km），可能入面夾雜咗舊嘅／次序掉轉嘅中途點，建議先檢查下面「實際途經幹道」再決定加入！`
        : "";

    // 5. Auto-generate crisp route name & incident keywords
    const distinctRoads = [];
    // Never name a toll-free / different-tunnel route after a toll tunnel approach road it merely touches
    // (e.g. Tai Po Road free route brushing 城門隧道公路 at Tai Wai must NOT be called "城隧公路 ➔ ...").
    const TUNNEL_ROAD_HINTS = [
      ["shingmun", /城隧|城門隧道/],
      ["lionrock", /獅子山隧道|獅隧/],
      ["tatescairn", /大老山/],
      ["aberdeen", /香港仔隧道|香隧/],
      ["tailam", /大欖隧道/],
      ["tsingsha", /青沙|尖山|沙田嶺隧道/],
    ];
    const misleadingRoad = (label) => TUNNEL_ROAD_HINTS.some(([tid, re]) => re.test(label) && !tunnels.includes(tid));
    for (const seg of segmentsDef) {
      if (seg.label && !misleadingRoad(seg.label) && !distinctRoads.includes(seg.label)) distinctRoads.push(seg.label);
    }
    // Fallback: no TD detectors on route (e.g. Wong Nai Chung Gap Rd / village roads) -> use traced step road names
    if (distinctRoads.length < 2) {
      const stepNames = [];
      for (const raw of traced.stepRoads || []) {
        const nm = shortenRoadBase(String(raw || "").split(/[;／/]/)[0]);
        if (nm && nm.length >= 2 && /[路道街橋隧廊幹線公]/.test(nm) && !stepNames.includes(nm)) stepNames.push(nm);
      }
      if (distinctRoads.length === 0 && stepNames.length >= 2) {
        distinctRoads.push(stepNames[0], stepNames[stepNames.length - 1]);
      } else if (distinctRoads.length === 1 && stepNames.length >= 1) {
        const other = stepNames.find((s) => s !== distinctRoads[0]);
        if (other) distinctRoads.push(other);
      } else if (distinctRoads.length === 0 && stepNames.length === 1) {
        distinctRoads.push(stepNames[0]);
      }
    }
    const autoName =
      distinctRoads.length >= 2
        ? `${distinctRoads[0]} ➔ ${distinctRoads[distinctRoads.length - 1]}`
        : distinctRoads[0] || `路線（${traced.distance_km} km）`;
    const finalName = (meta.customName || "").trim() || autoName;

    const incidentKws = [];
    for (const d of matchedDets) {
      const base = d.roadClean.split("近")[0].trim();
      if (base.length >= 2 && !incidentKws.includes(base)) incidentKws.push(base);
    }
    for (const tid of tunnels) {
      const def = HK_TUNNEL_DEFS.find((x) => x.id === tid);
      if (def && !incidentKws.includes(def.name)) incidentKws.push(def.name);
    }

    // Sample 3-4 road-snapped checkpoints along polyline for optional TDAS ETA queries
    const etaStops = [];
    const tracedPoly = Array.isArray(traced.polyline) ? traced.polyline : [];
    if (tracedPoly.length >= 2) {
      const nPts = tracedPoly.length;
      const pickIdxs = traced.distance_km >= 18 ? [0, Math.floor(nPts * 0.38), Math.floor(nPts * 0.72), nPts - 1] : [0, Math.floor(nPts * 0.5), nPts - 1];
      for (const idx of pickIdxs) {
        const p = tracedPoly[Math.min(nPts - 1, Math.max(0, idx))];
        if (p) etaStops.push([Math.round(p[0] * 10000) / 10000, Math.round(p[1] * 10000) / 10000]);
      }
    }

    const destPt =
      tracedPoly.length > 0
        ? [Math.round(tracedPoly[tracedPoly.length - 1][0] * 1e6) / 1e6, Math.round(tracedPoly[tracedPoly.length - 1][1] * 1e6) / 1e6]
        : null;

    return {
      id: `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      is_custom: true,
      name: finalName,
      short_name: finalName.slice(0, 10),
      baseline_minutes: traced.baseline_minutes,
      distance_km: traced.distance_km,
      gmaps_url: finalGmapsUrl,
      avoid_tolls: effectiveAvoidTolls,
      eta_stops: etaStops,
      dest_coord: destPt,
      tunnels,
      incident_kws: incidentKws.slice(0, 14),
      segments_def: segmentsDef,
      ordered_detectors: matchedDets.map((d) => [d.did, d.roadClean, d.hasCctv ? 1 : 0]),
      curated_cameras: curatedCameras,
      _preview: {
        engine: traced.engine || "valhalla",
        avoidTolls: effectiveAvoidTolls,
        roadsChain: distinctRoads.join(" ➔ ") || (traced.stepRoads || []).slice(0, 5).join(" ➔ "),
        loopWarning,
      },
    };
  }

  function evaluateCustomRoute(routeDef, allSpeeds, hktDate, bust) {
    const spMap = allSpeeds || {};
    const ordered = Array.isArray(routeDef.ordered_detectors) ? routeDef.ordered_detectors : [];
    const allSamples = [];
    const slowCameras = [];

    for (const [did, roadClean, hasCctv] of ordered) {
      const kmh = spMap[did];
      if (kmh == null) continue;
      allSamples.push({ did, roadClean, kmh });
      if (hasCctv && kmh <= 48) {
        slowCameras.push({
          key: did,
          label: roadClean,
          kmh,
          cls: kmh <= 25 ? "bad" : "warn",
          img_url: `https://tdcctv.data.one.gov.hk/${did}.JPG?t=${bust}`,
          alt_url: `https://tdcctv.data.one.gov.hk/image?key=${encodeURIComponent(did)}&t=${bust}`,
        });
      }
    }

    const segOut = (routeDef.segments_def || []).slice(0, 4).map((sd, idx) => {
      const vals = (sd.det_ids || []).map((id) => spMap[id]).filter((v) => v != null);
      return {
        id: `seg_${idx}`,
        label: sd.label,
        kmh: vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null,
        count: vals.length,
      };
    });

    let speedInfo = null;
    let liveMin = routeDef.baseline_minutes || 30;
    let extraMin = 0;

    if (allSamples.length > 0) {
      const avgKmh = Math.round(allSamples.reduce((a, b) => a + b.kmh, 0) / allSamples.length);
      const sorted = [...allSamples].sort((a, b) => a.kmh - b.kmh);
      const p10Idx = Math.max(0, Math.floor(sorted.length * 0.1));
      const bItem = sorted[p10Idx];
      const loItem = sorted[0];
      const hiItem = sorted[sorted.length - 1];

      // Per-segment weighted travel time (fast segments never dilute slow segments!)
      const baseMin = routeDef.baseline_minutes || 30;
      const hm = hktDate ? hktDate.getHours() * 60 + hktDate.getMinutes() : 720;
      const dow = hktDate ? hktDate.getDay() : 1;
      const isPeak = (hm >= 450 && hm <= 570) || (hm >= 1050 && hm <= 1200) || ((dow === 0 || dow === 6) && hm >= 720 && hm <= 1200);
      const urbanShare = baseMin * 0.28 * (isPeak ? 1.25 : 1.05);
      const activeSegs = segOut.filter((s) => s.kmh != null);
      const segFreeKmh = 68.0;
      let hwyMin = 0;
      if (activeSegs.length > 0) {
        const eachBase = (baseMin * 0.72) / activeSegs.length;
        for (const sg of activeSegs) {
          const ratio = Math.max(1.0, Math.min(3.2, segFreeKmh / Math.max(12.0, sg.kmh)));
          hwyMin += eachBase * ratio;
        }
      } else {
        const ratio = Math.max(1.0, Math.min(2.8, segFreeKmh / Math.max(15.0, avgKmh)));
        hwyMin = baseMin * 0.72 * ratio;
      }

      liveMin = Math.round(urbanShare + hwyMin);
      if (bItem.kmh <= 22) liveMin += 8;
      else if (bItem.kmh <= 35) liveMin += 4;
      else if (loItem.kmh <= 48) liveMin += 2;
      extraMin = Math.max(0, liveMin - baseMin);

      speedInfo = {
        avg_kmh: avgKmh,
        min_kmh: bItem.kmh,
        bottleneck_road: bItem.roadClean,
        lowest_kmh: loItem.kmh,
        lowest_road: loItem.roadClean,
        highest_kmh: hiItem.kmh,
        highest_road: hiItem.roadClean,
        detector_count: allSamples.length,
        live_min: liveMin,
        extra_min: extraMin,
        segments: segOut,
        slow_cameras: slowCameras,
      };
    }

    const cameras = (routeDef.curated_cameras || []).map((c) => {
      const kmh = c.near_det_id && spMap[c.near_det_id] != null ? spMap[c.near_det_id] : null;
      return {
        key: c.key,
        label: c.label,
        kmh,
        img_url: `https://tdcctv.data.one.gov.hk/${c.key}.JPG?t=${bust}`,
        alt_url: `https://tdcctv.data.one.gov.hk/image?key=${encodeURIComponent(c.key)}&t=${bust}`,
      };
    });

    return {
      speedInfo,
      liveMin,
      extraMin,
      slowCameras,
      cameras,
      toll: calcTunnelsToll(routeDef.tunnels || [], hktDate),
    };
  }

  // Ultra-compact v2 share format (~300 chars instead of 6,500 chars so WhatsApp NEVER truncates!)
  function encodeTripShare(trip) {
    const payload = {
      v: 2,
      o: trip.originName,
      d: trip.destName,
      r: (trip.routes || []).slice(0, 10).map((rt) =>
        rt.is_custom
          ? { c: 1, n: rt.name, u: rt.gmaps_url || "" }
          : { c: 0, id: rt.id }
      ),
    };
    const json = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(json);
    let bin = "";
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decodeTripShare(rawInput) {
    try {
      let encoded = String(rawInput || "").trim();
      // Allow pasting the whole WhatsApp share message or full URL directly!
      const m = encoded.match(/[?&]import=([A-Za-z0-9_-]+)/);
      if (m) encoded = m[1];
      const pad = encoded.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((encoded.length + 3) % 4);
      const bin = atob(pad);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const payload = JSON.parse(new TextDecoder().decode(bytes));
      if (!payload || !payload.o || !payload.d || !Array.isArray(payload.r)) return null;
      return {
        version: payload.v || 1,
        id: `trip_${Date.now().toString(36)}`,
        originName: String(payload.o).slice(0, 24),
        destName: String(payload.d).slice(0, 24),
        routes: payload.r.slice(0, 10).map((item, idx) =>
          item.c === 1
            ? payload.v >= 2
              ? {
                  id: `custom_imp_${Date.now().toString(36)}_${idx}`,
                  is_custom: true,
                  needs_compile: true,
                  name: String(item.n || "自訂路線").slice(0, 28),
                  short_name: String(item.n || "自訂路線").slice(0, 10),
                  gmaps_url: String(item.u || ""),
                }
              : {
                  id: `custom_imp_${Date.now().toString(36)}_${idx}`,
                  is_custom: true,
                  needs_compile: false,
                  name: String(item.n || "自訂路線").slice(0, 28),
                  short_name: String(item.n || "自訂路線").slice(0, 10),
                  baseline_minutes: Number(item.bm) || 30,
                  distance_km: Number(item.dk) || 20,
                  gmaps_url: String(item.u || ""),
                  tunnels: Array.isArray(item.t) ? item.t : [],
                  incident_kws: Array.isArray(item.k) ? item.k : [],
                  segments_def: Array.isArray(item.sd) ? item.sd : [],
                  ordered_detectors: Array.isArray(item.od) ? item.od : [],
                  curated_cameras: Array.isArray(item.cc) ? item.cc : [],
                }
            : { id: String(item.id || ""), is_custom: false }
        ),
      };
    } catch {
      return null;
    }
  }

  function extractDestCoord(route) {
    if (!route) return null;
    if (Array.isArray(route.dest_coord) && route.dest_coord.length === 2) {
      const [la, lo] = route.dest_coord;
      if (la >= 22.1 && la <= 22.6 && lo >= 113.8 && lo <= 114.5) return { lat: la, lng: lo };
    }
    if (Array.isArray(route.eta_stops) && route.eta_stops.length > 0) {
      const last = route.eta_stops[route.eta_stops.length - 1];
      if (Array.isArray(last) && last.length === 2) {
        const [la, lo] = last;
        if (la >= 22.1 && la <= 22.6 && lo >= 113.8 && lo <= 114.5) return { lat: la, lng: lo };
      }
    }
    const url = String(route.gmaps_url || "");
    if (url) {
      try {
        const u = new URL(url);
        const destParam = u.searchParams.get("destination") || u.searchParams.get("daddr") || "";
        const dm = destParam.match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
        if (dm) {
          const la = parseFloat(dm[1]);
          const lo = parseFloat(dm[2]);
          if (la >= 22.1 && la <= 22.6 && lo >= 113.8 && lo <= 114.5) return { lat: la, lng: lo };
        }
      } catch {}
      const re8m2 = /!8m2!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/g;
      let m;
      let lastValid = null;
      while ((m = re8m2.exec(url)) !== null) {
        const la = parseFloat(m[1]);
        const lo = parseFloat(m[2]);
        if (la >= 22.1 && la <= 22.6 && lo >= 113.8 && lo <= 114.5) lastValid = { lat: la, lng: lo };
      }
      if (lastValid) return lastValid;
      const dirM = url.match(/\/maps\/dir\/([^?]+)/i);
      if (dirM) {
        const segs = dirM[1].split("/").filter((s) => s && !s.startsWith("@") && !s.startsWith("data="));
        for (let i = segs.length - 1; i >= 0; i--) {
          const dec = decodeURIComponent(segs[i].replace(/\+/g, " ")).trim();
          const ll = dec.match(/^(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)$/);
          if (ll) {
            const la = parseFloat(ll[1]);
            const lo = parseFloat(ll[2]);
            if (la >= 22.1 && la <= 22.6 && lo >= 113.8 && lo <= 114.5) return { lat: la, lng: lo };
          }
        }
      }
    }
    return null;
  }

  async function fetchNearbyParking(lat, lng, vehicleType = "privateCar") {
    const apiBase = localStorage.getItem("hk_traffic_parking_api") || DEFAULT_PARKING_API;
    const url = `${apiBase}?lat=${encodeURIComponent(lat.toFixed(6))}&lng=${encodeURIComponent(lng.toFixed(6))}&vehicle=${encodeURIComponent(vehicleType)}`;
    const resp = await fetchWithTimeout(url, 9000);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const json = await resp.json();
    if (!json || !json.ok) throw new Error(json?.error || "未能讀取停車場資料");
    return json;
  }

  let enforcementCamsCache = null;

  async function fetchEnforcementCameras() {
    if (enforcementCamsCache) return enforcementCamsCache;
    const apiBase = localStorage.getItem("hk_traffic_cameras_api") || DEFAULT_CAMERAS_API;
    const resp = await fetchWithTimeout(apiBase, 12000);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const json = await resp.json();
    if (!json || !json.ok || !Array.isArray(json.cameras)) {
      throw new Error(json?.error || "未能載入運輸署相機資料");
    }
    enforcementCamsCache = json.cameras;
    return enforcementCamsCache;
  }

  function pointAtProgM(idx, targetM) {
    const segs = idx.segs;
    if (!segs || segs.length === 0) return null;
    const clamped = Math.max(0, Math.min(idx.totalM, targetM));
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      if (clamped <= s.startM + s.lenM || i === segs.length - 1) {
        const t = s.lenM > 0 ? Math.max(0, Math.min(1, (clamped - s.startM) / s.lenM)) : 0;
        return [s.lat1 + (s.lat2 - s.lat1) * t, s.lng1 + (s.lng2 - s.lng1) * t];
      }
    }
    const last = segs[segs.length - 1];
    return [last.lat2, last.lng2];
  }

  function getMacroTangent(idx, progM) {
    const p1 = pointAtProgM(idx, progM - 450);
    const p2 = pointAtProgM(idx, progM + 450);
    if (!p1 || !p2) return null;
    const cosLat = Math.cos(((p1[0] + p2[0]) * 0.5 * Math.PI) / 180);
    const dx = (p2[1] - p1[1]) * cosLat;
    const dy = p2[0] - p1[0];
    const norm = Math.hypot(dx, dy);
    if (norm < 1e-6) return null;
    return [dx / norm, dy / norm];
  }

  function getCameraDirVec(label, boundCode, lat, lng) {
    const s = String(label || "");
    // Extract ONLY parenthesized direction tag right after road name so cross-street labels like "與沙田路南行支路交界" never fool it!
    const parenM = s.match(/[（(]([^）)]+)[）)]/);
    const dirTag = parenM ? parenM[1] : "";

    // 1. Hong Kong expressways whose official TD "北行/南行" runs East-West or diagonally
    if (s.includes("屯門公路") && lng > 113.992 && lat < 22.378) {
      if (/南行|東行|九龍|荃灣/i.test(dirTag)) return [0.94, -0.34];
      if (/北行|西行|屯門|元朗/i.test(dirTag)) return [-0.94, 0.34];
    }
    if (s.includes("吐露港公路") && lat >= 22.434 && lng <= 114.188) {
      if (/南行|沙田|九龍/i.test(dirTag)) return [0.82, -0.57];
      if (/北行|大埔|粉嶺|上水/i.test(dirTag)) return [-0.82, 0.57];
    }
    if (s.includes("元朗公路")) {
      if (/南行|屯門/i.test(dirTag)) return [-0.78, -0.62];
      if (/北行|元朗|上水/i.test(dirTag)) return [0.78, 0.62];
    }
    if (s.includes("新田公路")) {
      if (/北行|粉嶺|上水/i.test(dirTag)) return [0.62, 0.78];
      if (/南行|元朗/i.test(dirTag)) return [-0.62, -0.78];
    }
    if (s.includes("大埔公路")) {
      if (/北行|大埔|沙田/i.test(dirTag)) return [0.62, 0.78];
      if (/南行|九龍|深水埗/i.test(dirTag)) return [-0.62, -0.78];
    }
    if (s.includes("柴灣道")) {
      if (/柴灣|東行/i.test(dirTag)) return [0.65, -0.76];
      if (/筲箕灣|西行/i.test(dirTag)) return [-0.65, 0.76];
    }
    if (s.includes("青山公路")) {
      if (/屯門方向|西行/i.test(dirTag)) return [-0.92, 0.38];
      if (/元朗市方向|九龍方向|東行/i.test(dirTag)) return [0.92, -0.38];
    }

    // 2. Named HK destination-direction tags ("XX方向")
    if (/深水埗方向/i.test(dirTag)) return [-0.55, -0.83];
    if (/美孚方向/i.test(dirTag)) return [-0.95, -0.3];
    if (/九龍方向/i.test(dirTag)) {
      if (s.includes("清水灣") || s.includes("西貢")) return [-0.75, -0.66];
      return [0.92, -0.38];
    }
    if (/西貢方向|大坳門方向/i.test(dirTag)) return [0.75, 0.66];
    if (/沙田方向/i.test(dirTag)) return [-0.8, -0.6];
    if (/香港仔方向|向香港仔/i.test(dirTag)) return [0.35, -0.94];
    if (/中環方向/i.test(dirTag)) return [0.35, 0.94];
    if (/上環方向/i.test(dirTag)) return [0.78, 0.62];
    if (/灣仔方向/i.test(dirTag)) return [-0.55, 0.83];
    if (/尖沙咀方向/i.test(dirTag)) return [-0.45, -0.89];
    if (/大埔方向|康樂園方向/i.test(dirTag)) return [0.78, 0.62];
    if (/八鄉方向|錦田方向/i.test(dirTag)) return [-0.78, -0.62];
    if (/大尾篤方向/i.test(dirTag)) return [0.95, 0.3];

    // 3. Standard 8-point compass direction (prefer parenthesized tag first!)
    const D = 0.7071;
    const src = dirTag || s;
    if (/東北行|NORTHEAST/i.test(src)) return [D, D];
    if (/東南行|SOUTHEAST/i.test(src)) return [D, -D];
    if (/西北行|NORTHWEST/i.test(src)) return [-D, D];
    if (/西南行|SOUTHWEST/i.test(src)) return [-D, -D];
    if (/北行|NORTH/i.test(src)) return [0, 1];
    if (/南行|SOUTH/i.test(src)) return [0, -1];
    if (/東行|EAST/i.test(src)) return [1, 0];
    if (/西行|WEST/i.test(src)) return [-1, 0];

    if (!dirTag && boundCode) {
      if (boundCode === "N") return [0, 1];
      if (boundCode === "S") return [0, -1];
      if (boundCode === "E") return [1, 0];
      if (boundCode === "W") return [-1, 0];
    }
    return null;
  }

  function matchEnforcementCameras(polyline, allCameras) {
    if (!Array.isArray(polyline) || polyline.length < 2 || !Array.isArray(allCameras)) return [];
    const idx = buildPolylineIndex(polyline);
    const hits = [];
    for (const c of allCameras) {
      const [kind, label, bound, lat, lng, limit] = c;
      const isRlc = kind === "rlc";
      const proj = projectPoint(lat, lng, idx);
      const maxDist = isRlc ? 30 : 45;
      if (proj.distM > maxDist) continue;

      const vec = getCameraDirVec(label, bound, lat, lng);
      if (vec) {
        const localDot = proj.ux * vec[0] + proj.uy * vec[1];
        const macro = getMacroTangent(idx, proj.progM);
        const macroDot = macro ? macro[0] * vec[0] + macro[1] * vec[1] : localDot;
        // Strict same-direction check: BOTH macro corridor heading AND local road tangent must agree!
        if (macroDot < 0.42 || localDot < 0.15) continue;
      }

      hits.push({
        kind: isRlc ? "rlc" : "sec",
        label: String(label || "").trim(),
        km: Math.round((proj.progM / 1000) * 10) / 10,
        progM: proj.progM,
        lat,
        lng,
        limit: Number(limit) || 0,
      });
    }
    hits.sort((a, b) => a.progM - b.progM);
    // Deduplicate identical labels or same-kind cameras within 45m along route
    const dedup = [];
    const seenLabels = new Set();
    for (const h of hits) {
      if (seenLabels.has(h.label)) continue;
      const prev = dedup[dedup.length - 1];
      if (prev && prev.kind === h.kind && Math.abs(prev.progM - h.progM) < 45) continue;
      seenLabels.add(h.label);
      dedup.push({ kind: h.kind, label: h.label, km: h.km, lat: h.lat, lng: h.lng, limit: h.limit });
    }
    return dedup;
  }

  let toiletPlacesCache = null;

  async function fetchToiletPlaces() {
    if (toiletPlacesCache) return toiletPlacesCache;
    const apiBase = localStorage.getItem("hk_traffic_toilets_api") || DEFAULT_TOILETS_API;
    const resp = await fetchWithTimeout(apiBase, 12000);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const json = await resp.json();
    if (!json || !json.ok || !Array.isArray(json.places)) {
      throw new Error(json?.error || "未能載入公廁及油站資料");
    }
    toiletPlacesCache = json.places;
    return toiletPlacesCache;
  }

  async function rankRouteToiletsByDetour(polyline) {
    if (!Array.isArray(polyline) || polyline.length < 2) return { shortest: [], along: [] };
    const allPlaces = await fetchToiletPlaces();
    const idx = buildPolylineIndex(polyline);

    // 1. Pre-filter candidates within 1.5 km perpendicular distance & bucket into 8 sequential journey zones (0..7)
    const buckets = Array.from({ length: 8 }, () => []);
    for (const p of allPlaces) {
      const [name, addr, lat, lng, openHr] = p;
      const proj = projectPoint(lat, lng, idx);
      if (proj.distM > 1500) continue;
      if (proj.progM < 150 && idx.totalM > 1500) continue;
      const frac = idx.totalM > 0 ? proj.progM / idx.totalM : 0;
      const zone = Math.min(7, Math.max(0, Math.floor(frac * 8)));
      buckets[zone].push({
        name,
        addr: addr || "",
        lat,
        lng,
        open: openHr || "",
        distM: proj.distM,
        progM: proj.progM,
        zone,
      });
    }

    // 2. Pick up to 3 closest distinct candidates per zone (up to 24 total) for 1-shot matrix calculation
    const picked = [];
    for (let z = 0; z < 8; z++) {
      const list = buckets[z].sort((a, b) => a.distM - b.distM);
      let countZ = 0;
      for (const c of list) {
        if (picked.some((e) => haversineM(e.t[0], e.t[1], c.lat, c.lng) < 120)) continue;
        const pA = pointAtProgM(idx, Math.max(0, c.progM - 1800));
        const pB = pointAtProgM(idx, Math.min(idx.totalM, c.progM + 1800));
        if (!pA || !pB) continue;
        picked.push({
          a: [Math.round(pA[0] * 1e5) / 1e5, Math.round(pA[1] * 1e5) / 1e5],
          t: [c.lat, c.lng],
          b: [Math.round(pB[0] * 1e5) / 1e5, Math.round(pB[1] * 1e5) / 1e5],
          name: c.name,
          addr: c.addr,
          open: c.open,
          zone: z,
          km: Math.round((c.progM / 1000) * 10) / 10,
        });
        countZ += 1;
        if (countZ >= 3) break;
      }
    }
    if (picked.length === 0) return { shortest: [], along: [] };

    // 3. Call Hong Kong Vercel Valhalla/OSRM matrix API once -> gets BOTH shortest (max 8) & along-route 8 zones (max 8)!
    const apiBase = localStorage.getItem("hk_traffic_toilets_api") || DEFAULT_TOILETS_API;
    const ctrl = new AbortController();
    const tid = setTimeout(() => ctrl.abort(), 12000);
    try {
      const resp = await fetch(apiBase, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: picked }),
        signal: ctrl.signal,
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const json = await resp.json();
      if (!json || !json.ok) throw new Error(json?.error || "未能計算兜路時間");
      return {
        shortest: Array.isArray(json.shortest) ? json.shortest.slice(0, 8) : (json.results || []).slice(0, 8),
        along: Array.isArray(json.along) ? json.along.slice(0, 8) : [],
      };
    } finally {
      clearTimeout(tid);
    }
  }

  window.HKRouteEngine = {
    expandAndParseMapsUrl,
    resolveStopDisplayName,
    extractDestCoord,
    fetchNearbyParking,
    fetchEnforcementCameras,
    matchEnforcementCameras,
    fetchToiletPlaces,
    rankRouteToiletsByDetour,
    traceDrivingRoute,
    traceAlternativeRoutes,
    calcPolylineOverlapRatio,
    buildAlternativeGmapsUrl,
    compileCustomRoute,
    evaluateCustomRoute,
    calcTunnelsToll,
    getLiveTimeVaryingTolls,
    isHkHoliday,
    VEHICLE_CLASSES,
    detectTunnelsFromText,
    detectTunnelsFromPolyline,
    inferStopsRequireTolls,
    enforceGoogleMapsTollFlag,
    shortenSpotName,
    encodeTripShare,
    decodeTripShare,
  };
})();
