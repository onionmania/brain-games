export const KR_PROVINCES_URL = "https://cdn.jsdelivr.net/gh/southkorea/southkorea-maps@master/kostat/2013/json/skorea_provinces_geo_simple.json";
export const KR_MUNICIPALITIES_URL = "https://cdn.jsdelivr.net/gh/southkorea/southkorea-maps@master/kostat/2013/json/skorea_municipalities_geo_simple.json";
export const KR_PROVINCES_URLS = [
  new URL("../../geo/skorea_provinces.json", import.meta.url).href,
  KR_PROVINCES_URL,
  "https://raw.githubusercontent.com/southkorea/southkorea-maps/master/kostat/2013/json/skorea_provinces_geo_simple.json"
];
export const KR_MUNICIPALITIES_URLS = [
  new URL("../../geo/skorea_municipalities.json", import.meta.url).href,
  KR_MUNICIPALITIES_URL,
  "https://raw.githubusercontent.com/southkorea/southkorea-maps/master/kostat/2013/json/skorea_municipalities_geo_simple.json"
];
export const PROVINCE_NAMES = {
  "11": "서울특별시",
  "21": "부산광역시",
  "22": "대구광역시",
  "23": "인천광역시",
  "24": "광주광역시",
  "25": "대전광역시",
  "26": "울산광역시",
  "29": "세종특별자치시",
  "31": "경기도",
  "32": "강원도",
  "33": "충청북도",
  "34": "충청남도",
  "35": "전라북도",
  "36": "전라남도",
  "37": "경상북도",
  "38": "경상남도",
  "39": "제주특별자치도"
};
export const DO_CODES = ["31", "32", "33", "34", "35", "36", "37", "38", "39"];
export const CITY_CODES = ["11", "21", "22", "23", "24", "25", "26", "29"];
export const SHORT_NAME = {
  "11": "서울",
  "21": "부산",
  "22": "대구",
  "23": "인천",
  "24": "광주",
  "25": "대전",
  "26": "울산",
  "29": "세종",
  "31": "경기",
  "32": "강원",
  "33": "충북",
  "34": "충남",
  "35": "전북",
  "36": "전남",
  "37": "경북",
  "38": "경남",
  "39": "제주"
};
export function provinceCodeOf(f) {
  return (f.properties.code || "").slice(0, 2);
}
export function nameOf(f) {
  return f.properties.name || "이름 없음";
}
export function codeOf(f) {
  return f.properties.code || f.properties.name || "?";
}
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const LAT0 = 36;
const KX = Math.cos(LAT0 * Math.PI / 180);
function rawXY(lon, lat) {
  return [lon * KX, -lat];
}
function walkCoords(coords, cb) {
  if (typeof coords[0] === "number") {
    cb(coords[0], coords[1]);
    return;
  }
  for (const c of coords) walkCoords(c, cb);
}
export function rawBBox(features) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const f of features) {
    if (!f.geometry) continue;
    walkCoords(f.geometry.coordinates, (lon, lat) => {
      const [x, y] = rawXY(lon, lat);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    });
  }
  return { minX, minY, maxX, maxY };
}
export function makeProjection(features, width, height, pad = 24) {
  const b = rawBBox(features);
  const dx = Math.max(1e-9, b.maxX - b.minX);
  const dy = Math.max(1e-9, b.maxY - b.minY);
  const s = Math.min((width - pad * 2) / dx, (height - pad * 2) / dy);
  const ox = (width - dx * s) / 2;
  const oy = (height - dy * s) / 2;
  return {
    fx: (lon, lat) => {
      const [x, y] = rawXY(lon, lat);
      return [ox + (x - b.minX) * s, oy + (y - b.minY) * s];
    }
  };
}
function ringPath(ring, proj) {
  let d = "";
  for (let i = 0; i < ring.length; i++) {
    const [x, y] = proj.fx(ring[i][0], ring[i][1]);
    d += (i === 0 ? "M" : "L") + x.toFixed(2) + " " + y.toFixed(2);
  }
  return d + "Z";
}
export function pathOf(f, proj) {
  const g = f.geometry;
  if (!g) return "";
  if (g.type === "Polygon") return g.coordinates.map((r) => ringPath(r, proj)).join(" ");
  if (g.type === "MultiPolygon")
    return g.coordinates.map((poly) => poly.map((r) => ringPath(r, proj)).join(" ")).join(" ");
  return "";
}
export function screenBBox(f, proj) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  if (!f.geometry) return { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  walkCoords(f.geometry.coordinates, (lon, lat) => {
    const [x, y] = proj.fx(lon, lat);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  });
  return { minX, minY, maxX, maxY };
}
export function centerOf(f, proj) {
  const b = screenBBox(f, proj);
  return { x: (b.minX + b.maxX) / 2, y: (b.minY + b.maxY) / 2 };
}
export function playTone(kind) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const notes = kind === "ok" ? [660, 880, 1180] : [220, 165];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === "ok" ? "sine" : "square";
      osc.frequency.value = f;
      const t = ctx.currentTime + i * 0.09;
      gain.gain.setValueAtTime(1e-4, t);
      gain.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.16);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.2);
    });
    window.setTimeout(() => ctx.close().catch(() => {
    }), 900);
  } catch {
  }
}
export function mergeCityDistricts(features) {
  const out = [];
  const byCity = /* @__PURE__ */ new Map();
  for (const f of features) {
    const name = nameOf(f);
    const m = /^(.+?시)(.+구)$/.exec(name);
    if (m) {
      const key = provinceCodeOf(f) + "|" + m[1];
      const arr = byCity.get(key);
      if (arr) arr.push(f);
      else byCity.set(key, [f]);
    } else {
      out.push(f);
    }
  }
  for (const [key, group] of byCity) {
    const cityName = key.split("|")[1];
    const polys = [];
    for (const f of group) {
      const g = f.geometry;
      if (!g) continue;
      if (g.type === "Polygon") polys.push(g.coordinates);
      else if (g.type === "MultiPolygon") polys.push(...g.coordinates);
    }
    out.push({
      type: "Feature",
      properties: { ...group[0].properties, code: group[0].properties.code, name: cityName },
      geometry: { type: "MultiPolygon", coordinates: polys }
    });
  }
  return out;
}
export function nationwideUnits(provinces, municipalities) {
  const doUnits = mergeCityDistricts(municipalities.filter((f) => !CITY_CODES.includes(provinceCodeOf(f))));
  const metro = provinces.filter((f) => CITY_CODES.includes(codeOf(f).slice(0, 2)));
  return [...metro, ...doUnits];
}
