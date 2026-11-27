import { BRAND_KEYS, BRAND_LOGOS, CAR_KEYS, CAR_LOGOS } from "./dobble-brands.js";
import { CHARACTERS, CHARACTER_KEYS } from "./dobble-characters.js";
import { FLAGS_BY_REGION, FLAG_NAMES } from "./dobble-flags.js";
export { isCar, isBrand, brandImage } from "./dobble-brands.js";
export { isCharacter, characterImage } from "./dobble-characters.js";
export { FLAG_REGIONS, FLAGS_BY_REGION } from "./dobble-flags.js";
export const THEMES = [
  {
    id: "animals",
    label: "동물",
    emoji: "🦁",
    symbols: [
      "🦁",
      "🐘",
      "🐶",
      "🐱",
      "🐧",
      "🐵",
      "🐯",
      "🐻",
      "🐼",
      "🐨",
      "🐮",
      "🐷",
      "🐸",
      "🐰",
      "🦊",
      "🐺",
      "🦒",
      "🦓",
      "🐢",
      "🐍",
      "🦉",
      "🦅",
      "🐬",
      "🐳",
      "🦋",
      "🐝",
      "🐴",
      "🐗",
      "🐑",
      "🐔",
      "🦆",
      "🦢",
      "🦜",
      "🦎",
      "🐊",
      "🐙",
      "🦀",
      "🦐",
      "🐠",
      "🦈",
      "🐌",
      "🐞",
      "🦂",
      "🕷️",
      "🦇",
      "🐿️"
    ]
  },
  {
    id: "food",
    label: "과일/음식",
    emoji: "🍎",
    symbols: [
      "🍎",
      "🍌",
      "🍉",
      "🍕",
      "🍔",
      "🍇",
      "🍓",
      "🍑",
      "🍍",
      "🥝",
      "🥕",
      "🌽",
      "🍞",
      "🧀",
      "🍗",
      "🍟",
      "🌭",
      "🍜",
      "🍣",
      "🍰",
      "🍫",
      "🍦",
      "🥑",
      "🍊",
      "🍋",
      "🥦",
      "🍐",
      "🍒",
      "🥭",
      "🥥",
      "🫐",
      "🍆",
      "🥔",
      "🧄",
      "🧅",
      "🥬",
      "🍄",
      "🥨",
      "🥞",
      "🧇",
      "🍩",
      "🍪",
      "🍿",
      "🥤",
      "🍺",
      "🍚"
    ]
  },
  {
    id: "sports",
    label: "스포츠/탈것",
    emoji: "⚽",
    symbols: [
      "⚽",
      "🏀",
      "🚲",
      "🚗",
      "✈️",
      "🏈",
      "🎾",
      "🏐",
      "⚾",
      "🏓",
      "🥊",
      "⛳",
      "🛹",
      "🚌",
      "🚑",
      "🚒",
      "🚜",
      "🚂",
      "🚁",
      "🚀",
      "⛵",
      "🛵",
      "🏍️",
      "🚕",
      "🛴",
      "🚚",
      "🏸",
      "🥋",
      "🏹",
      "🎳",
      "⛸️",
      "🎣",
      "🚓",
      "🚛",
      "🚐",
      "🛻",
      "🚤",
      "🛶",
      "🚢",
      "🛸",
      "🎿",
      "🏂",
      "🤿",
      "🛷",
      "🚉",
      "🚟"
    ]
  },
  {
    id: "flags",
    label: "세계 국기",
    emoji: "🚩",
    symbols: FLAGS_BY_REGION.all
  },
  {
    id: "characters",
    label: "포켓몬스터",
    emoji: "⚡",
    symbols: CHARACTER_KEYS
  },
  {
    id: "clubs",
    label: "축구 클럽 엠블럼",
    emoji: "⚽",
    symbols: [
      "club:86",
      "club:81",
      "club:78",
      "club:92",
      "club:95",
      "club:559",
      "club:90",
      "club:94",
      "club:77",
      "club:79",
      "club:82",
      "club:87",
      "club:89",
      "club:5",
      "club:4",
      "club:3",
      "club:721",
      "club:10",
      "club:11",
      "club:12",
      "club:15",
      "club:16",
      "club:17",
      "club:18",
      "club:19",
      "club:1",
      "club:2",
      "club:6",
      "club:28",
      "club:65",
      "club:66",
      "club:57",
      "club:64",
      "club:61",
      "club:73",
      "club:67",
      "club:58",
      "club:62",
      "club:563",
      "club:76",
      "club:109",
      "club:98",
      "club:108",
      "club:113",
      "club:100",
      "club:110",
      "club:102",
      "club:103",
      "club:99",
      "club:112",
      "club:524",
      "club:523",
      "club:516",
      "club:548",
      "club:511",
      "club:512",
      "club:546",
      "club:678",
      "club:674",
      "club:675",
      "club:503",
      "club:1903",
      "club:498"
    ]
  },
  {
    id: "cars",
    label: "자동차 엠블럼",
    emoji: "🏎️",
    symbols: CAR_KEYS
  },
  {
    id: "brands",
    label: "세계 유명 기업 로고",
    emoji: "🏢",
    symbols: BRAND_KEYS
  }
];
export const THEME_MAP = Object.fromEntries(
  THEMES.map((t) => [t.id, t])
);
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function iconSizeFor(count) {
  if (count <= 4) return 0.3;
  if (count <= 6) return 0.245;
  if (count <= 8) return 0.2;
  return 0.155;
}
function layout(symbols, matchSet, hard, side) {
  const count = symbols.length;
  const base = iconSizeFor(count);
  const placed = [];
  const sizes = symbols.map(
    () => hard ? base * (0.78 + Math.random() * 0.42) : base * (0.95 + Math.random() * 0.1)
  );
  const order = sizes.map((s, i) => ({ s, i })).sort((a, b) => b.s - a.s).map((o) => o.i);
  const out = [];
  let shrink = 1;
  for (const idx of order) {
    let size = sizes[idx] * shrink;
    let spot = null;
    for (let attempt = 0; attempt < 600 && !spot; attempt++) {
      if (attempt > 0 && attempt % 150 === 0) {
        shrink *= 0.94;
        size = sizes[idx] * shrink;
      }
      const rad = size * 1.042;
      const maxR = Math.max(0.05, 1 - rad * 1.02);
      const r = maxR * Math.pow(Math.random(), 0.42);
      const a = Math.random() * Math.PI * 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      const ok = placed.every((p) => {
        const dx = p.x - x;
        const dy = p.y - y;
        return Math.hypot(dx, dy) >= (p.size + size) * 1.042 + 0.02;
      });
      if (ok) spot = { x, y };
    }
    const final = spot ?? { x: 0, y: 0 };
    placed.push({ ...final, rad: size * 1.042, size });
    const sym = symbols[idx];
    out.push({
      key: `${side}-${idx}-${sym}`,
      symbol: sym,
      x: final.x,
      y: final.y,
      size,
      rotation: hard ? (Math.random() - 0.5) * 300 : (Math.random() - 0.5) * 30,
      isMatch: matchSet.has(sym)
    });
  }
  return shuffle(out);
}
export function themePool(themeId, region = "all") {
  if (themeId === "flags") return FLAGS_BY_REGION[region] ?? FLAGS_BY_REGION.all;
  return THEME_MAP[themeId].symbols;
}
export function deckPool(themeId, iconsPerCard, region = "all") {
  const base = themePool(themeId, region);
  const required = iconsPerCard * iconsPerCard - iconsPerCard + 1;
  return shuffle(base).slice(0, Math.min(required, base.length));
}
export function generatePair(themeId, iconsPerCard, matches, hard, region = "all") {
  const pool = deckPool(themeId, iconsPerCard, region);
  const needed = iconsPerCard * 2 - matches;
  const picked = pool.slice(0, needed);
  const shared = picked.slice(0, matches);
  const rest = picked.slice(matches);
  const leftOnly = rest.slice(0, iconsPerCard - matches);
  const rightOnly = rest.slice(iconsPerCard - matches);
  const matchSet = new Set(shared);
  return {
    matches: shared,
    left: layout(shuffle([...shared, ...leftOnly]), matchSet, hard, "L"),
    right: layout(shuffle([...shared, ...rightOnly]), matchSet, hard, "R")
  };
}
export const DIFFICULTIES = [
  { id: "intro", label: "입문", icons: 4, desc: "그림 4개 · 아주 크게" },
  { id: "easy", label: "쉬움", icons: 6, desc: "그림 6개" },
  { id: "normal", label: "보통", icons: 8, desc: "그림 8개 · 표준" },
  { id: "hard", label: "어려움", icons: 11, desc: "그림 11개 · 회전/크기 변화" }
];
export const SYMBOL_NAMES = {
  // animals
  "🦁": "사자",
  "🐘": "코끼리",
  "🐶": "강아지",
  "🐱": "고양이",
  "🐧": "펭귄",
  "🐵": "원숭이",
  "🐯": "호랑이",
  "🐻": "곰",
  "🐼": "판다",
  "🐨": "코알라",
  "🐮": "소",
  "🐷": "돼지",
  "🐸": "개구리",
  "🐰": "토끼",
  "🦊": "여우",
  "🐺": "늑대",
  "🦒": "기린",
  "🦓": "얼룩말",
  "🐢": "거북이",
  "🐍": "뱀",
  "🦉": "부엉이",
  "🦅": "독수리",
  "🐬": "돌고래",
  "🐳": "고래",
  "🦋": "나비",
  "🐝": "벌",
  // food
  "🍎": "사과",
  "🍌": "바나나",
  "🍉": "수박",
  "🍕": "피자",
  "🍔": "햄버거",
  "🍇": "포도",
  "🍓": "딸기",
  "🍑": "복숭아",
  "🍍": "파인애플",
  "🥝": "키위",
  "🥕": "당근",
  "🌽": "옥수수",
  "🍞": "빵",
  "🧀": "치즈",
  "🍗": "닭다리",
  "🍟": "감자튀김",
  "🌭": "핫도그",
  "🍜": "라면",
  "🍣": "초밥",
  "🍰": "케이크",
  "🍫": "초콜릿",
  "🍦": "아이스크림",
  "🥑": "아보카도",
  "🍊": "귤",
  "🍋": "레몬",
  "🥦": "브로콜리",
  // sports / vehicles
  "⚽": "축구공",
  "🏀": "농구공",
  "🚲": "자전거",
  "🚗": "자동차",
  "✈️": "비행기",
  "🏈": "미식축구공",
  "🎾": "테니스공",
  "🏐": "배구공",
  "⚾": "야구공",
  "🏓": "탁구",
  "🥊": "권투 글러브",
  "⛳": "골프",
  "🛹": "스케이트보드",
  "🚌": "버스",
  "🚑": "구급차",
  "🚒": "소방차",
  "🚜": "트랙터",
  "🚂": "기차",
  "🚁": "헬리콥터",
  "🚀": "로켓",
  "⛵": "돛단배",
  "🛵": "스쿠터",
  "🏍️": "오토바이",
  "🚕": "택시",
  "🛴": "킥보드",
  "🚚": "트럭",
  // flags
  "flag:kr": "대한민국",
  "flag:us": "미국",
  "flag:jp": "일본",
  "flag:fr": "프랑스",
  "flag:gb": "영국",
  "flag:br": "브라질",
  "flag:de": "독일",
  "flag:it": "이탈리아",
  "flag:ca": "캐나다",
  "flag:au": "호주",
  "flag:cn": "중국",
  "flag:es": "스페인",
  "flag:mx": "멕시코",
  "flag:in": "인도",
  "flag:ru": "러시아",
  "flag:se": "스웨덴",
  "flag:nl": "네덜란드",
  "flag:ch": "스위스",
  "flag:ar": "아르헨티나",
  "flag:th": "태국",
  "flag:vn": "베트남",
  "flag:za": "남아프리카 공화국",
  "flag:eg": "이집트",
  "flag:gr": "그리스",
  "flag:pt": "포르투갈",
  "flag:no": "노르웨이",
  // faces
  "😀": "웃는 얼굴",
  "😭": "우는 얼굴",
  "😡": "화난 얼굴",
  "😎": "선글라스",
  "😍": "하트 눈",
  "😂": "눈물나게 웃는 얼굴",
  "😴": "자는 얼굴",
  "🤔": "생각하는 얼굴",
  "😱": "놀란 얼굴",
  "🤢": "메스꺼운 얼굴",
  "🥶": "추운 얼굴",
  "🤒": "아픈 얼굴",
  "😇": "천사",
  "🤠": "카우보이",
  "🥳": "파티 얼굴",
  "😜": "메롱",
  "😐": "무표정",
  "😳": "당황한 얼굴",
  "🤡": "광대",
  "👻": "유령",
  "😈": "장난꾸러기 악마",
  "🤖": "로봇",
  "💀": "해골",
  "🙄": "눈 굴리기",
  "😬": "찡그린 얼굴",
  "🤩": "반짝이는 눈"
};
const EXTRA_NAMES = {
  "🐴": "말",
  "🐗": "멧돼지",
  "🐑": "양",
  "🐔": "닭",
  "🦆": "오리",
  "🦢": "백조",
  "🦜": "앵무새",
  "🦎": "도마뱀",
  "🐊": "악어",
  "🐙": "문어",
  "🦀": "게",
  "🦐": "새우",
  "🐠": "물고기",
  "🦈": "상어",
  "🐌": "달팽이",
  "🐞": "무당벌레",
  "🦂": "전갈",
  "🕷️": "거미",
  "🦇": "박쥐",
  "🐿️": "다람쥐",
  "🍐": "배",
  "🍒": "체리",
  "🥭": "망고",
  "🥥": "코코넛",
  "🫐": "블루베리",
  "🍆": "가지",
  "🥔": "감자",
  "🧄": "마늘",
  "🧅": "양파",
  "🥬": "상추",
  "🍄": "버섯",
  "🥨": "프레첼",
  "🥞": "팬케이크",
  "🧇": "와플",
  "🍩": "도넛",
  "🍪": "쿠키",
  "🍿": "팝콘",
  "🥤": "음료수",
  "🍺": "맥주",
  "🍚": "밥",
  "🏸": "배드민턴",
  "🥋": "태권도복",
  "🏹": "양궁",
  "🎳": "볼링",
  "⛸️": "스케이트",
  "🎣": "낚시",
  "🚓": "경찰차",
  "🚛": "대형트럭",
  "🚐": "승합차",
  "🛻": "픽업트럭",
  "🚤": "모터보트",
  "🛶": "카누",
  "🚢": "배",
  "🛸": "비행접시",
  "🎿": "스키",
  "🏂": "스노보드",
  "🤿": "잠수",
  "🛷": "썰매",
  "🚉": "역",
  "🚟": "모노레일",
  "flag:pl": "폴란드",
  "flag:cz": "체코",
  "flag:at": "오스트리아",
  "flag:be": "벨기에",
  "flag:dk": "덴마크",
  "flag:fi": "핀란드",
  "flag:ie": "아일랜드",
  "flag:tr": "튀르키예",
  "flag:sa": "사우디아라비아",
  "flag:il": "이스라엘",
  "flag:sg": "싱가포르",
  "flag:my": "말레이시아",
  "flag:id": "인도네시아",
  "flag:ph": "필리핀",
  "flag:nz": "뉴질랜드",
  "flag:cl": "칠레",
  "flag:pe": "페루",
  "flag:co": "콜롬비아",
  "flag:ua": "우크라이나",
  "flag:hu": "헝가리",
  "😁": "활짝 웃는 얼굴",
  "😅": "식은땀",
  "😉": "윙크",
  "😌": "편안한 얼굴",
  "😔": "시무룩",
  "😖": "괴로운 얼굴",
  "😤": "씩씩거림",
  "😪": "졸린 얼굴",
  "🤧": "재채기",
  "🤯": "머리 폭발",
  "🥴": "어지러운 얼굴",
  "🤫": "쉿",
  "🤥": "거짓말쟁이",
  "😷": "마스크",
  "🤓": "안경 쓴 얼굴",
  "🧐": "외눈 안경",
  "👽": "외계인",
  "🎃": "호박 등",
  "😺": "웃는 고양이",
  "🙃": "거꾸로 얼굴"
};
Object.assign(SYMBOL_NAMES, EXTRA_NAMES);
export const CLUB_CRESTS = {
  "club:86": { name: "레알 마드리드" },
  "club:81": { name: "FC 바르셀로나" },
  "club:78": { name: "아틀레티코 마드리드" },
  "club:92": { name: "레알 소시에다드" },
  "club:95": { name: "발렌시아" },
  "club:559": { name: "세비야" },
  "club:90": { name: "레알 베티스" },
  "club:94": { name: "비야레알" },
  "club:77": { name: "아틀레틱 빌바오" },
  "club:79": { name: "오사수나" },
  "club:82": { name: "헤타페" },
  "club:87": { name: "라요 바예카노" },
  "club:89": { name: "마요르카" },
  "club:5": { name: "바이에른 뮌헨" },
  "club:4": { name: "도르트문트" },
  "club:3": { name: "레버쿠젠" },
  "club:721": { name: "라이프치히" },
  "club:10": { name: "슈투트가르트" },
  "club:11": { name: "볼프스부르크" },
  "club:12": { name: "베르더 브레멘" },
  "club:15": { name: "마인츠" },
  "club:16": { name: "아우크스부르크" },
  "club:17": { name: "프라이부르크" },
  "club:18": { name: "묀헨글라트바흐" },
  "club:19": { name: "프랑크푸르트" },
  "club:1": { name: "FC 쾰른" },
  "club:2": { name: "호펜하임" },
  "club:6": { name: "샬케 04" },
  "club:28": { name: "우니온 베를린" },
  "club:65": { name: "맨체스터 시티" },
  "club:66": { name: "맨체스터 유나이티드" },
  "club:57": { name: "아스널" },
  "club:64": { name: "리버풀" },
  "club:61": { name: "첼시" },
  "club:73": { name: "토트넘 홋스퍼" },
  "club:67": { name: "뉴캐슬 유나이티드" },
  "club:58": { name: "아스톤 빌라" },
  "club:62": { name: "에버턴" },
  "club:563": { name: "웨스트햄" },
  "club:76": { name: "울버햄프턴" },
  "club:109": { name: "유벤투스" },
  "club:98": { name: "AC 밀란" },
  "club:108": { name: "인터 밀란" },
  "club:113": { name: "나폴리" },
  "club:100": { name: "AS 로마" },
  "club:110": { name: "라치오" },
  "club:102": { name: "아탈란타" },
  "club:103": { name: "볼로냐" },
  "club:99": { name: "피오렌티나" },
  "club:112": { name: "파르마" },
  "club:524": { name: "파리 생제르맹" },
  "club:523": { name: "올랭피크 리옹" },
  "club:516": { name: "올랭피크 마르세유" },
  "club:548": { name: "AS 모나코" },
  "club:511": { name: "툴루즈" },
  "club:512": { name: "브레스트" },
  "club:546": { name: "랑스" },
  "club:678": { name: "아약스" },
  "club:674": { name: "PSV 에인트호번" },
  "club:675": { name: "페예노르트" },
  "club:503": { name: "포르투" },
  "club:1903": { name: "벤피카" },
  "club:498": { name: "스포르팅 CP" }
};
export const clubLogo = (s) => `https://crests.football-data.org/${s.slice(5)}.png`;
Object.assign(
  SYMBOL_NAMES,
  Object.fromEntries(Object.entries(CLUB_CRESTS).map(([k, v]) => [k, v.name])),
  Object.fromEntries(Object.entries(CAR_LOGOS).map(([k, v]) => [k, v.name])),
  Object.fromEntries(Object.entries(BRAND_LOGOS).map(([k, v]) => [k, v.name])),
  Object.fromEntries(Object.entries(CHARACTERS).map(([k, v]) => [k, v.name])),
  FLAG_NAMES
);
export const isFlag = (s) => s.startsWith("flag:");
export const isClub = (s) => s.startsWith("club:");
export const flagCode = (s) => s.slice(5);
export const symbolName = (s) => SYMBOL_NAMES[s] ?? s;
export function generateCards(themeId, iconsPerCard, matches, hard, cardCount, region = "all") {
  const pool = deckPool(themeId, iconsPerCard, region);
  const unique = iconsPerCard - matches;
  const needed = matches + unique * cardCount;
  const take = (i) => pool[i % pool.length];
  const shared = Array.from({ length: matches }, (_, i) => take(i));
  const matchSet = new Set(shared);
  const cards = [];
  let cursor = matches;
  for (let c = 0; c < cardCount; c++) {
    const own = [];
    while (own.length < unique) {
      const sym = take(cursor++);
      if (!matchSet.has(sym) && !own.includes(sym)) own.push(sym);
      if (cursor > needed + pool.length * 2) break;
    }
    cards.push(layout(shuffle([...shared, ...own]), matchSet, hard, `C${c}`));
  }
  return { cards, matches: shared };
}
