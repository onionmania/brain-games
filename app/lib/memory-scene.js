export const DIFFICULTIES = [
  { v: 1, label: "입문", w: 1e3, h: 620, layout: [[1]], people: 4, props: 4, desc: "방 1개 · 인물 4명" },
  { v: 2, label: "쉬움", w: 1400, h: 640, layout: [[1, 1]], people: 6, props: 6, desc: "방 2개 · 인물 6명" },
  { v: 3, label: "보통", w: 1400, h: 1040, layout: [[1.3, 1], [1, 1.3]], people: 10, props: 9, desc: "방 4개 · 인물 10명" },
  { v: 4, label: "어려움", w: 1800, h: 1080, layout: [[1, 1.4, 1], [1.4, 1, 1]], people: 16, props: 13, desc: "방 6개 · 인물 16명" }
];
export const COLORS = {
  red: { name: "빨간색", hex: "#d1543f" },
  orange: { name: "주황색", hex: "#e48a3c" },
  yellow: { name: "노란색", hex: "#ecc94b" },
  green: { name: "초록색", hex: "#5f9e4f" },
  blue: { name: "파란색", hex: "#4a80c0" },
  purple: { name: "보라색", hex: "#8a63b8" },
  pink: { name: "분홍색", hex: "#ee9fb7" },
  brown: { name: "갈색", hex: "#8a5a35" },
  black: { name: "검은색", hex: "#34343a" },
  white: { name: "흰색", hex: "#f6f3ec" },
  gray: { name: "회색", hex: "#a3a3a3" }
};
const CLOTH_COLORS = ["red", "orange", "yellow", "green", "blue", "purple", "pink", "black", "brown"];
const HAIR_COLORS = ["black", "brown", "yellow", "orange", "black", "brown"];
const PROP_COLORS = ["red", "orange", "yellow", "green", "blue", "purple", "pink"];
const SKINS = ["#f6d7bd", "#eec4a1", "#dcaa83", "#b98462", "#8e5c3f"];
export const ITEMS = {
  apple: "사과",
  banana: "바나나",
  flowers: "꽃다발",
  balloon: "풍선",
  umbrella: "우산",
  book: "책",
  phone: "휴대폰",
  cup: "컵",
  teddy: "곰 인형",
  bag: "가방",
  icecream: "아이스크림",
  clipboard: "클립보드",
  thermometer: "체온계",
  medicine: "약봉투",
  key: "열쇠",
  pencil: "연필",
  suitcase: "여행 가방",
  ball: "축구공",
  basket: "장바구니",
  newspaper: "신문",
  camera: "카메라",
  bread: "빵",
  whistle: "호루라기",
  flashlight: "손전등",
  microphone: "마이크",
  broom: "빗자루",
  tray: "쟁반",
  map: "지도",
  ladle: "국자",
  extinguisher: "소화기",
  racket: "라켓",
  shovel: "모래 삽",
  fish: "물고기",
  leash: "강아지 목줄"
};
const ALL_ITEMS = Object.keys(ITEMS);
export const NOTHING = "아무것도 없음";
export const HAT_NAMES = {
  cap: "야구 모자",
  beanie: "털모자",
  ribbon: "리본 머리띠",
  nurse: "간호사 모자",
  surgical: "수술 모자",
  police: "경찰 모자",
  helmet: "헬멧",
  toque: "요리사 모자",
  beret: "베레모",
  straw: "밀짚모자",
  pilot: "조종사 모자"
};
const VISIT = ["apple", "banana", "flowers", "balloon", "umbrella", "book", "phone", "cup", "teddy", "bag", "icecream", "key", "newspaper", "camera", "bread", "map"];
const COMMON_ROLES = [
  { role: "할머니", outfit: "casual", gender: "f", elder: true, hats: ["beret", "beanie"], items: VISIT },
  { role: "할아버지", outfit: "casual", gender: "m", elder: true, hats: ["cap", "beret"], items: VISIT },
  { role: "남자아이", outfit: "casual", gender: "m", kid: true, hats: ["cap", "beanie"], items: [...VISIT, "ball"] },
  { role: "여자아이", outfit: "casual", gender: "f", kid: true, hats: ["ribbon", "beanie"], items: [...VISIT, "ball"] },
  { role: "아저씨", outfit: "casual", gender: "m", hats: ["cap", "beanie"], items: VISIT },
  { role: "아주머니", outfit: "casual", gender: "f", hats: ["beret", "straw"], items: VISIT },
  { role: "회사원", outfit: "suit", gender: "any", items: ["phone", "bag", "cup", "newspaper", "umbrella", "key"] },
  { role: "경찰관", outfit: "uniform", gender: "any", hat: "police", topColor: "blue", items: ["whistle", "flashlight", "phone", "map", "clipboard"] },
  { role: "택배 기사", outfit: "uniform", gender: "m", hat: "cap", topColor: "brown", items: ["clipboard", "phone", "key", "pencil"] },
  { role: "청소부", outfit: "uniform", gender: "any", hat: "cap", topColor: "green", items: ["broom", "cup", "key"] },
  { role: "대학생", outfit: "casual", gender: "any", hats: ["cap", "beanie"], items: ["book", "phone", "cup", "pencil", "bag", "camera"] },
  { role: "사진작가", outfit: "casual", gender: "any", hats: ["beret", "cap"], items: ["camera", "map", "phone", "bag"] },
  { role: "배달원", outfit: "uniform", gender: "any", hat: "cap", topColor: "red", items: ["bag", "phone", "key", "bread"] },
  { role: "아기 엄마", outfit: "casual", gender: "f", hats: ["straw", "beret"], items: ["teddy", "bag", "balloon", "cup", "bread"] }
];
export const PROP_NAMES = {
  clock: "벽시계",
  window: "창문",
  poster: "포스터",
  calendar: "달력",
  tv: "텔레비전",
  frame: "그림 액자",
  numberSign: "번호판",
  plant: "화분",
  bed: "침대",
  wheelchair: "휠체어",
  balloons: "풍선 다발",
  chair: "의자",
  trash: "쓰레기통",
  sofa: "소파",
  table: "탁자",
  vending: "자판기",
  bookshelf: "책장",
  bicycle: "자전거",
  bench: "벤치",
  parasol: "파라솔",
  tree: "나무",
  cart: "쇼핑 카트",
  dog: "강아지",
  cat: "고양이",
  desk: "책상",
  board: "칠판"
};
const WALL_KINDS = ["clock", "window", "poster", "calendar", "tv", "frame", "numberSign", "board"];
const PROP_ABSENT_EXTRA = ["피아노", "어항", "우체통", "냉장고", "자동차", "기차", "로봇", "지구본", "드럼", "망원경"];
export const PLACES = [
  {
    key: "hospital",
    name: "병원",
    emoji: "🏥",
    rooms: [
      { name: "진료실", wall: "#eef3ee" },
      { name: "병실", wall: "#f1ebe4" },
      { name: "대기실", wall: "#eee9f2" },
      { name: "수술실", wall: "#e4efef" },
      { name: "약국", wall: "#f3efe1" },
      { name: "소아과", wall: "#f6e8ea" }
    ],
    roles: [
      { role: "의사", outfit: "coat", gender: "any", items: ["clipboard", "thermometer", "phone", "cup", "pencil", "book"] },
      { role: "간호사", outfit: "scrubs", gender: "any", hat: "nurse", items: ["clipboard", "thermometer", "medicine", "cup", "pencil"] },
      { role: "환자", outfit: "patient", gender: "any", items: ["cup", "phone", "book", "medicine", "banana", "apple"] },
      { role: "외과 의사", outfit: "scrubs", gender: "any", hat: "surgical", topColor: "green", items: ["clipboard", "phone", "cup"] },
      { role: "약사", outfit: "coat", gender: "any", items: ["medicine", "pencil", "clipboard", "phone"] }
    ],
    wall: ["clock", "window", "poster", "calendar", "tv", "numberSign", "frame"],
    floor: ["plant", "bed", "wheelchair", "balloons", "chair", "trash", "sofa", "vending"]
  },
  {
    key: "school",
    name: "학교",
    emoji: "🏫",
    rooms: [
      { name: "교실", wall: "#f3eee2" },
      { name: "과학실", wall: "#e8f0ea" },
      { name: "음악실", wall: "#f2e9f1" },
      { name: "도서실", wall: "#f1ece3" },
      { name: "급식실", wall: "#eef1e6" },
      { name: "보건실", wall: "#e9eff3" }
    ],
    roles: [
      { role: "선생님", outfit: "casual", gender: "any", items: ["book", "pencil", "clipboard", "cup", "phone"] },
      { role: "교장 선생님", outfit: "suit", gender: "any", elder: true, items: ["book", "cup", "newspaper", "microphone"] },
      { role: "남학생", outfit: "student", gender: "m", kid: true, items: ["book", "pencil", "ball", "bag", "apple", "phone"] },
      { role: "여학생", outfit: "student", gender: "f", kid: true, items: ["book", "pencil", "racket", "bag", "icecream", "phone"] },
      { role: "조리사", outfit: "chef", gender: "any", hat: "toque", items: ["ladle", "tray", "bread"] },
      { role: "보건 선생님", outfit: "coat", gender: "f", items: ["thermometer", "medicine", "clipboard"] }
    ],
    wall: ["clock", "window", "poster", "calendar", "board", "frame"],
    floor: ["desk", "chair", "bookshelf", "plant", "trash", "table", "balloons"]
  },
  {
    key: "cafe",
    name: "카페",
    emoji: "☕",
    rooms: [
      { name: "주문대", wall: "#efe5da" },
      { name: "창가 자리", wall: "#f1ece4" },
      { name: "테라스", wall: "#e7efe3", outdoor: true, ground: "#d9c7a6" },
      { name: "2층 좌석", wall: "#ece6ef" }
    ],
    roles: [
      { role: "바리스타", outfit: "apron", gender: "any", hats: ["cap", "beret"], items: ["cup", "tray", "phone"] },
      { role: "사장님", outfit: "apron", gender: "any", items: ["cup", "key", "clipboard", "phone"] },
      { role: "케이크 요리사", outfit: "chef", gender: "any", hat: "toque", items: ["bread", "tray"] }
    ],
    wall: ["clock", "window", "poster", "frame", "tv", "numberSign"],
    floor: ["table", "chair", "sofa", "plant", "bookshelf", "cat", "trash"]
  },
  {
    key: "beach",
    name: "해변",
    emoji: "🏖️",
    rooms: [
      { name: "모래사장", wall: "#cfe8f5", outdoor: true, ground: "#ecd9a4" },
      { name: "바닷가", wall: "#bfe0f2", outdoor: true, ground: "#dcc690" },
      { name: "매점", wall: "#f4e9d6" },
      { name: "샤워장", wall: "#e2eef3" }
    ],
    roles: [
      { role: "안전요원", outfit: "uniform", gender: "any", topColor: "red", hats: ["straw", "cap"], items: ["whistle", "flashlight", "map"] },
      { role: "수영하는 사람", outfit: "swim", gender: "any", items: ["ball", "shovel", "icecream", "cup", "fish"] },
      { role: "아이스크림 장수", outfit: "apron", gender: "any", hat: "straw", items: ["icecream", "tray"] },
      { role: "모래놀이 하는 아이", outfit: "swim", gender: "any", kid: true, items: ["shovel", "ball", "fish", "icecream"] }
    ],
    wall: ["window", "poster", "clock", "numberSign"],
    floor: ["parasol", "chair", "trash", "balloons", "dog", "bench", "vending"]
  },
  {
    key: "park",
    name: "공원",
    emoji: "🌳",
    rooms: [
      { name: "놀이터", wall: "#cde6f2", outdoor: true, ground: "#bcd39a" },
      { name: "잔디밭", wall: "#d6ecf4", outdoor: true, ground: "#a9cc85" },
      { name: "호숫가", wall: "#cfe3ef", outdoor: true, ground: "#b8d39c" },
      { name: "관리실", wall: "#efe9df" }
    ],
    roles: [
      { role: "운동하는 사람", outfit: "sport", gender: "any", hats: ["cap"], items: ["cup", "phone", "racket", "ball"] },
      { role: "화가", outfit: "casual", gender: "any", hat: "beret", items: ["pencil", "book", "cup"] },
      { role: "풍선 장수", outfit: "apron", gender: "any", hats: ["straw", "cap"], items: ["balloon"] },
      { role: "강아지 산책하는 사람", outfit: "casual", gender: "any", items: ["leash", "phone", "cup"] }
    ],
    wall: ["window", "poster", "clock"],
    floor: ["tree", "bench", "bicycle", "dog", "trash", "balloons", "parasol", "cat"]
  },
  {
    key: "mart",
    name: "마트",
    emoji: "🛒",
    rooms: [
      { name: "계산대", wall: "#eef0ea" },
      { name: "과일 코너", wall: "#f3ede0" },
      { name: "과자 코너", wall: "#f3e7ea" },
      { name: "빵집", wall: "#f4ecdf" },
      { name: "주차장", wall: "#e6e8ea" }
    ],
    roles: [
      { role: "계산원", outfit: "apron", gender: "any", hats: ["cap"], items: ["phone", "pencil", "bag"] },
      { role: "점원", outfit: "apron", gender: "any", hats: ["cap"], items: ["basket", "clipboard", "apple", "banana"] },
      { role: "제빵사", outfit: "chef", gender: "any", hat: "toque", items: ["bread", "tray"] },
      { role: "장보는 손님", outfit: "casual", gender: "any", items: ["basket", "apple", "banana", "bread", "bag"] }
    ],
    wall: ["clock", "poster", "numberSign", "calendar", "tv"],
    floor: ["cart", "vending", "plant", "trash", "table", "bicycle"]
  },
  {
    key: "library",
    name: "도서관",
    emoji: "📚",
    rooms: [
      { name: "열람실", wall: "#f2ede2" },
      { name: "어린이 책방", wall: "#f5e8e3" },
      { name: "안내 데스크", wall: "#e9eef0" },
      { name: "휴게실", wall: "#eef0e4" }
    ],
    roles: [
      { role: "사서", outfit: "casual", gender: "any", items: ["book", "clipboard", "pencil", "key"] },
      { role: "책 읽는 학생", outfit: "student", gender: "any", kid: true, items: ["book", "pencil", "bag"] },
      { role: "동화 구연가", outfit: "casual", gender: "f", hats: ["beret"], items: ["book", "microphone", "teddy"] }
    ],
    wall: ["clock", "window", "poster", "frame", "calendar"],
    floor: ["bookshelf", "desk", "chair", "sofa", "plant", "trash"]
  },
  {
    key: "airport",
    name: "공항",
    emoji: "✈️",
    rooms: [
      { name: "출국장", wall: "#e8edf2" },
      { name: "탑승구", wall: "#eef0f4" },
      { name: "면세점", wall: "#f3ece6" },
      { name: "수하물 찾는 곳", wall: "#ecefe8" }
    ],
    roles: [
      { role: "조종사", outfit: "uniform", gender: "any", hat: "pilot", topColor: "black", items: ["suitcase", "cup", "map", "phone"] },
      { role: "승무원", outfit: "uniform", gender: "any", topColor: "blue", items: ["suitcase", "tray", "cup", "phone"] },
      { role: "여행객", outfit: "casual", gender: "any", hats: ["straw", "cap"], items: ["suitcase", "map", "camera", "phone", "bag"] },
      { role: "공항 경비원", outfit: "uniform", gender: "any", hat: "police", topColor: "black", items: ["flashlight", "whistle", "phone"] }
    ],
    wall: ["clock", "window", "poster", "tv", "numberSign"],
    floor: ["chair", "plant", "vending", "trash", "cart", "sofa"]
  },
  {
    key: "restaurant",
    name: "식당",
    emoji: "🍽️",
    rooms: [
      { name: "주방", wall: "#eef0ec" },
      { name: "홀", wall: "#f3ebe0" },
      { name: "단체석", wall: "#efe6e8" },
      { name: "계산대", wall: "#ece9e2" }
    ],
    roles: [
      { role: "요리사", outfit: "chef", gender: "any", hat: "toque", items: ["ladle", "tray", "bread", "fish"] },
      { role: "종업원", outfit: "apron", gender: "any", items: ["tray", "cup", "pencil", "clipboard"] },
      { role: "사장님", outfit: "suit", gender: "any", items: ["phone", "key", "cup"] }
    ],
    wall: ["clock", "window", "poster", "frame", "tv", "calendar"],
    floor: ["table", "chair", "plant", "trash", "cat", "sofa"]
  },
  {
    key: "firestation",
    name: "소방서",
    emoji: "🚒",
    rooms: [
      { name: "차고", wall: "#ece7e2" },
      { name: "사무실", wall: "#eef0e9" },
      { name: "훈련장", wall: "#d5e8f2", outdoor: true, ground: "#c9c3b5" },
      { name: "휴게실", wall: "#f2ebe3" }
    ],
    roles: [
      { role: "소방관", outfit: "firefighter", gender: "any", hat: "helmet", topColor: "orange", items: ["extinguisher", "flashlight", "map", "phone"] },
      { role: "구급대원", outfit: "uniform", gender: "any", hats: ["cap"], topColor: "blue", items: ["medicine", "clipboard", "flashlight"] },
      { role: "소방서장", outfit: "suit", gender: "any", items: ["phone", "map", "cup", "microphone"] }
    ],
    wall: ["clock", "window", "poster", "calendar", "numberSign", "board"],
    floor: ["desk", "chair", "dog", "trash", "plant", "bicycle"]
  },
  {
    key: "gym",
    name: "체육관",
    emoji: "🏀",
    rooms: [
      { name: "농구장", wall: "#efe8dc" },
      { name: "탁구장", wall: "#e8eef0" },
      { name: "탈의실", wall: "#eef0ea" },
      { name: "매점", wall: "#f3ebe2" }
    ],
    roles: [
      { role: "체육 선생님", outfit: "sport", gender: "any", hats: ["cap"], items: ["whistle", "clipboard", "ball"] },
      { role: "농구 선수", outfit: "sport", gender: "any", items: ["ball", "cup"] },
      { role: "탁구 선수", outfit: "sport", gender: "any", items: ["racket", "ball"] },
      { role: "심판", outfit: "uniform", gender: "any", topColor: "black", hats: ["cap"], items: ["whistle", "clipboard"] }
    ],
    wall: ["clock", "poster", "numberSign", "board", "tv"],
    floor: ["bench", "trash", "vending", "plant", "chair"]
  },
  {
    key: "station",
    name: "기차역",
    emoji: "🚉",
    rooms: [
      { name: "매표소", wall: "#ecebe6" },
      { name: "대합실", wall: "#eeeae2" },
      { name: "승강장", wall: "#e5e9ed" },
      { name: "편의점", wall: "#eaf0e8" }
    ],
    roles: [
      { role: "역무원", outfit: "uniform", gender: "any", hat: "pilot", topColor: "blue", items: ["whistle", "flashlight", "clipboard", "map"] },
      { role: "기관사", outfit: "uniform", gender: "any", hat: "cap", topColor: "black", items: ["map", "cup", "flashlight"] },
      { role: "여행객", outfit: "casual", gender: "any", hats: ["straw", "cap"], items: ["suitcase", "map", "camera", "bread"] },
      { role: "편의점 직원", outfit: "apron", gender: "any", hats: ["cap"], items: ["basket", "phone", "bread"] }
    ],
    wall: ["clock", "window", "poster", "tv", "numberSign"],
    floor: ["bench", "vending", "trash", "plant", "cart", "chair"]
  },
  {
    key: "bakery",
    name: "빵집",
    emoji: "🥐",
    rooms: [
      { name: "진열대", wall: "#f4e8d6" },
      { name: "주방", wall: "#eef0ea" },
      { name: "계산대", wall: "#f2e6e0" },
      { name: "카페 자리", wall: "#eee9e0" }
    ],
    roles: [
      { role: "제빵사", outfit: "chef", gender: "any", hat: "toque", items: ["bread", "tray", "ladle"] },
      { role: "빵집 사장님", outfit: "apron", gender: "any", items: ["bread", "key", "clipboard", "phone"] },
      { role: "점원", outfit: "apron", gender: "any", hats: ["cap", "beret"], items: ["tray", "bread", "cup"] },
      { role: "빵 사러 온 손님", outfit: "casual", gender: "any", hats: ["beret", "cap", "straw"], items: ["bread", "bag", "basket", "phone"] }
    ],
    wall: ["clock", "window", "poster", "frame", "numberSign"],
    floor: ["table", "chair", "plant", "cart", "cat", "trash"]
  }
];
export const PLACE_BY_KEY = Object.fromEntries(PLACES.map((p) => [p.key, p]));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rand = (a, b) => a + Math.random() * (b - a);
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function picker(arr) {
  let bag = [];
  return () => {
    if (!bag.length) bag = shuffle(arr);
    return bag.pop();
  };
}
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
export const PERSON_W = 100;
export const PERSON_H = 240;
const PROP_SIZE = {
  clock: [0.14, 0.14],
  window: [0.24, 0.2],
  poster: [0.14, 0.18],
  calendar: [0.13, 0.15],
  tv: [0.24, 0.17],
  frame: [0.22, 0.16],
  numberSign: [0.16, 0.1],
  board: [0.42, 0.2],
  plant: [0.16, 0.26],
  bed: [0.46, 0.24],
  wheelchair: [0.22, 0.24],
  balloons: [0.18, 0.34],
  chair: [0.15, 0.22],
  trash: [0.11, 0.14],
  sofa: [0.38, 0.2],
  table: [0.3, 0.22],
  vending: [0.2, 0.4],
  bookshelf: [0.28, 0.38],
  bicycle: [0.32, 0.2],
  bench: [0.36, 0.16],
  parasol: [0.3, 0.42],
  tree: [0.3, 0.5],
  cart: [0.22, 0.2],
  dog: [0.18, 0.13],
  cat: [0.13, 0.11],
  desk: [0.3, 0.18]
};
function makeProp(kind, nextColor) {
  switch (kind) {
    case "clock":
      return { kind, hour: 1 + Math.floor(Math.random() * 12) };
    case "window":
      return { kind, weather: pick(["sun", "rain", "snow", "cloud", "moon"]) };
    case "poster":
      return { kind, shape: pick(["heart", "star", "circle", "triangle"]), color: nextColor() };
    case "calendar":
      return { kind, day: 1 + Math.floor(Math.random() * 30) };
    case "tv":
      return { kind, show: pick(["soccer", "news", "fish", "cartoon"]) };
    case "frame":
      return { kind, scene: pick(["mountain", "sea", "flower"]) };
    case "numberSign":
      return { kind, number: 1 + Math.floor(Math.random() * 9), color: nextColor() };
    case "board":
      return { kind, number: 10 + Math.floor(Math.random() * 90) };
    case "plant":
      return { kind, pot: nextColor(), flower: nextColor() };
    case "bed":
      return { kind, blanket: nextColor() };
    case "balloons":
      return { kind, colors: Array.from({ length: 2 + Math.floor(Math.random() * 4) }, () => nextColor()) };
    case "table":
      return { kind, on: pick(["cake", "vase", "laptop", "teapot"]) };
    case "bookshelf":
      return { kind, books: 3 + Math.floor(Math.random() * 5) };
    case "cart":
      return { kind, items: 1 + Math.floor(Math.random() * 4) };
    case "tree":
      return { kind, fruit: pick(["red", "orange", "yellow", "purple"]) };
    case "dog":
      return { kind, color: pick(["brown", "black", "white", "yellow", "gray"]) };
    case "cat":
      return { kind, color: pick(["orange", "black", "white", "gray"]) };
    default:
      return { kind, color: nextColor() };
  }
}
function buildRooms(spec, place) {
  const frame = 14;
  const rows = spec.layout;
  const rowH = (spec.h - frame) / rows.length;
  const names = shuffle(place.rooms);
  const rooms = [];
  let k = 0;
  rows.forEach((row, ri) => {
    const total = row.reduce((a, b) => a + b, 0);
    let x = frame;
    row.forEach((ratio) => {
      const w = (spec.w - frame) * ratio / total - frame;
      const def = names[k++ % names.length];
      const y = frame + ri * rowH;
      const h = rowH - frame;
      rooms.push({
        name: def.name,
        x,
        y,
        w,
        h,
        wall: def.wall,
        outdoor: !!def.outdoor,
        ground: def.ground ?? "#ece6dc",
        floorTop: y + h * 0.46,
        inset: Math.min(w, h) * 0.09
      });
      x += w + frame;
    });
  });
  return rooms;
}
const depthScale = (room, feetY) => {
  const t = (feetY - room.floorTop) / (room.y + room.h - room.floorTop);
  const front = room.h * 0.56 / PERSON_H;
  return front * (0.7 + 0.3 * t);
};
export function makeScene(difficulty, placeKey = "hospital") {
  const spec = DIFFICULTIES.find((d) => d.v === difficulty) ?? DIFFICULTIES[0];
  const place = PLACE_BY_KEY[placeKey] ?? PLACES[0];
  const rooms = buildRooms(spec, place);
  const nextColor = picker(PROP_COLORS);
  const nextCloth = picker(CLOTH_COLORS);
  const nextHair = picker(HAIR_COLORS);
  const props = [];
  const placeRoles = shuffle(place.roles);
  const roles = [...placeRoles.slice(0, Math.min(placeRoles.length, Math.max(2, Math.ceil(spec.people * 0.4)))), ...shuffle(COMMON_ROLES)].filter((r, i, arr) => arr.findIndex((x) => x.role === r.role) === i).slice(0, spec.people);
  const people = [];
  roles.forEach((r, idx) => {
    const gender = r.gender === "m" || r.gender === "f" ? r.gender : Math.random() < 0.5 ? "m" : "f";
    const hairStyles = r.elder ? gender === "m" ? ["bald", "short"] : ["bun", "curly", "short"] : gender === "m" ? ["short", "curly", "short", "bald"].filter((s) => !(r.kid && s === "bald")) : r.kid ? ["pigtails", "ponytail", "long", "bun"] : ["long", "bun", "ponytail", "curly", "short"];
    let right = Math.random() < 0.72 ? pick(r.items) : null;
    let left = Math.random() < 0.55 ? pick(r.items.filter((it) => it !== right)) : null;
    if (!right && !left) right = pick(r.items);
    if (right === left) left = null;
    let hat = null;
    let fixedHat = false;
    if (r.hat) {
      hat = { type: r.hat, color: r.hat === "helmet" ? "yellow" : r.hat === "surgical" ? "green" : r.hat === "police" ? "blue" : r.hat === "pilot" ? "black" : nextColor() };
      fixedHat = r.hat !== "cap" && r.hat !== "beret" && r.hat !== "straw";
    } else if (r.hats?.length && Math.random() < 0.35) hat = { type: pick(r.hats), color: nextColor() };
    const outfitTop = r.topColor ?? nextCloth();
    const style = pick(hairStyles);
    const kid = !!r.kid;
    people.push({
      id: `p${idx}`,
      role: r.role,
      room: 0,
      outfit: r.outfit,
      gender,
      kid,
      elder: !!r.elder,
      skin: pick(SKINS),
      hair: { style, color: r.elder ? "gray" : nextHair() },
      top: outfitTop,
      bottom: nextCloth(),
      skirt: gender === "f" && (r.outfit === "casual" || r.outfit === "student") && Math.random() < 0.45,
      stripes: (r.outfit === "casual" || r.outfit === "sport") && Math.random() < 0.3,
      hat,
      fixedHat,
      glasses: Math.random() < (r.elder ? 0.55 : 0.25),
      mustache: gender === "m" && !kid && Math.random() < (r.elder ? 0.5 : 0.22),
      right,
      left,
      x: 0,
      y: 0,
      scale: 1,
      bbox: { x: 0, y: 0, w: 0, h: 0 }
    });
  });
  const order = shuffle(people.map((_, i) => i));
  const roomOf = order.map((_, k) => k % rooms.length);
  const placedPeople = [];
  order.forEach((pi, k) => {
    const p = people[pi];
    let ri = roomOf[k];
    let done = false;
    for (let attempt = 0; attempt < 500 && !done; attempt++) {
      if (attempt > 0 && attempt % 120 === 0) ri = (ri + 1) % rooms.length;
      const room = rooms[ri];
      const feet = rand(room.floorTop + room.h * 0.08, room.y + room.h - 10);
      const s = depthScale(room, feet) * (p.kid ? 0.72 : 1) * (attempt > 300 ? 0.88 : 1);
      const pw = PERSON_W * s;
      const ph = PERSON_H * s + (p.hat ? 16 * s : 0);
      const t = (feet - room.floorTop) / (room.y + room.h - room.floorTop);
      const inset = room.inset * (1 - t) + 4;
      const x = rand(room.x + inset + pw / 2, room.x + room.w - inset - pw / 2);
      const box = { x: x - pw / 2, y: feet - ph, w: pw, h: ph };
      if (box.y < room.y + 4) continue;
      const ok = placedPeople.every((o) => {
        if (!overlap(o.bbox, box)) return true;
        const [back, front] = o.y < feet ? [o.bbox, box] : [box, o.bbox];
        const upper = { ...back, h: back.h * 0.75 };
        return !overlap(upper, front);
      });
      if (!ok) continue;
      p.room = ri;
      p.x = x;
      p.y = feet;
      p.scale = s;
      p.bbox = box;
      placedPeople.push(p);
      done = true;
    }
  });
  const usedKinds = /* @__PURE__ */ new Set();
  const wallPool = picker(place.wall);
  const floorPool = picker(place.floor);
  for (let i = 0, tries = 0; props.length < spec.props && tries < spec.props * 12; tries++, i++) {
    const ri = i % rooms.length;
    const room = rooms[ri];
    const wantWall = !room.outdoor && i % 2 === 0;
    let kind = null;
    for (let t = 0; t < 14 && !kind; t++) {
      const k = wantWall ? wallPool() : floorPool();
      if (!usedKinds.has(k)) kind = k;
    }
    if (!kind) continue;
    const isWall = WALL_KINDS.includes(kind);
    const [rw, rh] = PROP_SIZE[kind] ?? [0.2, 0.2];
    let placed = null;
    for (let t = 0; t < 80 && !placed; t++) {
      let box;
      if (isWall) {
        const pw = rw * room.h;
        const ph = rh * room.h;
        box = { x: rand(room.x + room.inset + 6, room.x + room.w - room.inset - pw - 6), y: rand(room.y + room.inset + 8, room.floorTop - ph - 10), w: pw, h: ph };
      } else {
        const feet = rand(room.floorTop + 4, room.y + room.h - 6);
        const k = 0.75 + 0.25 * ((feet - room.floorTop) / (room.y + room.h - room.floorTop));
        const pw = rw * room.h * k;
        const ph = rh * room.h * k;
        const tt = (feet - room.floorTop) / (room.y + room.h - room.floorTop);
        const inset = room.inset * (1 - tt) + 4;
        box = { x: rand(room.x + inset, room.x + room.w - inset - pw), y: feet - ph, w: pw, h: ph };
      }
      if (box.w <= 0 || box.y < room.y + room.inset * 0.7 || box.x < room.x || box.x + box.w > room.x + room.w) continue;
      if (props.some((p) => overlap(p.bbox, box))) continue;
      if (placedPeople.some((p) => overlap(p.bbox, box))) continue;
      placed = box;
    }
    if (!placed) continue;
    usedKinds.add(kind);
    props.push({ ...makeProp(kind, nextColor), room: ri, bbox: placed, wall: isWall });
  }
  return {
    place: place.key,
    difficulty,
    w: spec.w,
    h: spec.h,
    rooms,
    people: placedPeople.sort((a, b) => a.y - b.y),
    props
  };
}
const hasBatchim = (word) => {
  const c = word.charCodeAt(word.length - 1);
  if (c < 44032 || c > 55203) return false;
  return (c - 44032) % 28 !== 0;
};
export const josa = (word, withB, withoutB) => word + (hasBatchim(word) ? withB : withoutB);
function makeChoices(answer, pool, count) {
  const others = shuffle([...new Set(pool)].filter((p) => p !== answer)).slice(0, count - 1);
  return shuffle([answer, ...others]);
}
const colorName = (c) => COLORS[c].name;
const CLOTH_NAMES = CLOTH_COLORS.map((c) => COLORS[c].name);
const PROP_COLOR_NAMES = PROP_COLORS.map((c) => COLORS[c].name);
const HAIR_NAMES = [...new Set(HAIR_COLORS.map((c) => COLORS[c].name))];
const ANIMAL_COLOR_NAMES = ["갈색", "검은색", "흰색", "노란색", "회색", "주황색"];
const OUTFIT_TOP_Q = {
  coat: "가운 안에 입은 셔츠 색깔은?",
  scrubs: "근무복 색깔은?",
  patient: "환자복 무늬 색깔은?",
  apron: "앞치마 색깔은?",
  suit: "넥타이 색깔은?",
  chef: "목에 두른 스카프 색깔은?",
  swim: "수영복 색깔은?",
  sport: "운동복 색깔은?",
  student: "교복 넥타이 색깔은?",
  casual: "윗옷 색깔은?"
};
export function makeQuestions(scene, choiceCount = 4) {
  const qs = [];
  const add = (id, text, answer, pool, focus) => {
    const choices = makeChoices(answer, pool, choiceCount);
    if (choices.length >= 3) qs.push({ id, text, answer, choices, focus });
  };
  const itemPool = [...ALL_ITEMS.map((k) => ITEMS[k]), NOTHING];
  const people = scene.people;
  const roleNames = people.map((p) => p.role);
  const place = PLACE_BY_KEY[scene.place];
  const allRoles = [...place.roles, ...COMMON_ROLES].map((r) => r.role);
  const roomNames = scene.rooms.map((r) => r.name);
  const allRoomNames = place.rooms.map((r) => r.name);
  for (const p of people) {
    const who = p.role;
    const sub = josa(who, "이", "가");
    const rightName = p.right ? ITEMS[p.right] : NOTHING;
    const leftName = p.left ? ITEMS[p.left] : NOTHING;
    add(`${p.id}-right`, `${sub} 오른손에 들고 있던 것은?`, rightName, itemPool.filter((n) => n !== leftName || leftName === NOTHING), [p.bbox]);
    add(`${p.id}-left`, `${sub} 왼손에 들고 있던 것은?`, leftName, itemPool.filter((n) => n !== rightName || rightName === NOTHING), [p.bbox]);
    if (!p.elder && p.hair.style !== "bald" && !(p.hat && p.fixedHat && p.hat.type === "surgical")) add(`${p.id}-hair`, `${who}의 머리 색깔은?`, colorName(p.hair.color), HAIR_NAMES, [p.bbox]);
    const topQ = OUTFIT_TOP_Q[p.outfit];
    if (topQ && !(p.outfit === "uniform" || p.outfit === "firefighter")) add(`${p.id}-top`, `${who}의 ${topQ}`, colorName(p.top), CLOTH_NAMES, [p.bbox]);
    if (p.outfit === "casual" || p.outfit === "suit" || p.outfit === "student") {
      add(`${p.id}-bottom`, `${who}의 ${p.skirt ? "치마" : "바지"} 색깔은?`, colorName(p.bottom), CLOTH_NAMES, [p.bbox]);
    }
    if (p.hat && !p.fixedHat) add(`${p.id}-hatcolor`, `${sub} 쓰고 있던 ${HAT_NAMES[p.hat.type]}의 색깔은?`, colorName(p.hat.color), PROP_COLOR_NAMES, [p.bbox]);
    if (!p.fixedHat) {
      add(`${p.id}-hat`, `${sub} 머리에 쓰고 있던 것은?`, p.hat ? HAT_NAMES[p.hat.type] : "아무것도 안 씀", ["야구 모자", "털모자", "리본 머리띠", "베레모", "밀짚모자", "아무것도 안 씀", "헬멧"], [p.bbox]);
    }
    add(`${p.id}-room`, `${sub} 있던 곳은?`, scene.rooms[p.room].name, [...roomNames, ...allRoomNames], [p.bbox]);
  }
  const countPool = (n) => Array.from({ length: Math.max(n + 3, 6) }, (_, i) => `${i}명`);
  const glasses = people.filter((p) => p.glasses);
  add("glasses-count", "안경을 쓴 사람은 모두 몇 명?", `${glasses.length}명`, countPool(people.length), glasses.map((p) => p.bbox));
  if (glasses.length === 1) add("glasses-who", "안경을 쓰고 있던 사람은?", glasses[0].role, roleNames, [glasses[0].bbox]);
  const mustache = people.filter((p) => p.mustache);
  if (mustache.length === 1) add("mustache-who", "콧수염이 있던 사람은?", mustache[0].role, roleNames, [mustache[0].bbox]);
  else if (people.length >= 5) add("mustache-count", "콧수염이 있던 사람은 모두 몇 명?", `${mustache.length}명`, countPool(people.length), mustache.map((p) => p.bbox));
  const stripes = people.filter((p) => p.stripes);
  if (stripes.length === 1) add("stripes-who", "줄무늬 옷을 입고 있던 사람은?", stripes[0].role, roleNames, [stripes[0].bbox]);
  const skirts = people.filter((p) => p.skirt);
  if (skirts.length === 1) add("skirt-who", "치마를 입고 있던 사람은?", skirts[0].role, roleNames, [skirts[0].bbox]);
  const absentRoles = allRoles.filter((r) => !roleNames.includes(r));
  if (absentRoles.length && roleNames.length >= 3) {
    const absent = pick(absentRoles);
    qs.push({ id: "absent-person", text: "그림에 없었던 사람은?", answer: absent, choices: shuffle([absent, ...shuffle(roleNames).slice(0, choiceCount - 1)]), focus: [] });
  }
  if (people.length >= 4) {
    const both = people.filter((p) => p.right && p.left);
    add("both-hands", "양손에 모두 무언가를 들고 있던 사람은 몇 명?", `${both.length}명`, countPool(people.length), both.map((p) => p.bbox));
  }
  for (const item of ALL_ITEMS) {
    const holders = people.filter((p) => p.right === item || p.left === item);
    if (holders.length === 1) add(`holder-${item}`, `${josa(ITEMS[item], "을", "를")} 들고 있던 사람은?`, holders[0].role, roleNames, [holders[0].bbox]);
  }
  if (scene.rooms.length > 1) {
    scene.rooms.forEach((room, ri) => {
      const inRoom = people.filter((p) => p.room === ri);
      add(`room${ri}-count`, `${room.name}에 있던 사람은 모두 몇 명?`, `${inRoom.length}명`, countPool(people.length), [room]);
    });
    const absentRoom = allRoomNames.filter((n) => !roomNames.includes(n));
    if (absentRoom.length && roomNames.length >= 3) {
      const a = pick(absentRoom);
      qs.push({ id: "absent-room", text: "그림에 없었던 곳은?", answer: a, choices: shuffle([a, ...shuffle(roomNames).slice(0, choiceCount - 1)]), focus: [] });
    }
  }
  scene.props.forEach((pr, i) => {
    const f = [pr.bbox];
    const where = scene.rooms.length > 1 ? `${scene.rooms[pr.room].name}의 ` : "";
    const id = `prop${i}`;
    switch (pr.kind) {
      case "clock":
        add(id, `${where}벽시계가 가리키던 시각은?`, `${pr.hour}시`, Array.from({ length: 12 }, (_, i2) => `${i2 + 1}시`), f);
        break;
      case "window":
        add(id, `${where}창밖 날씨는 어땠나요?`, { sun: "맑음", rain: "비", snow: "눈", cloud: "흐림", moon: "밤(달)" }[pr.weather], ["맑음", "비", "눈", "흐림", "밤(달)"], f);
        break;
      case "poster":
        add(id, `${where}포스터에 그려진 모양은?`, { heart: "하트", star: "별", circle: "동그라미", triangle: "세모" }[pr.shape], ["하트", "별", "동그라미", "세모", "네모"], f);
        add(`${id}-c`, `${where}포스터에 그려진 모양의 색깔은?`, colorName(pr.color), PROP_COLOR_NAMES, f);
        break;
      case "calendar":
        add(id, `${where}달력에 크게 적힌 날짜는?`, `${pr.day}일`, Array.from({ length: 30 }, (_, i2) => `${i2 + 1}일`).filter((d) => Math.abs(parseInt(d) - pr.day) <= 8), f);
        break;
      case "tv":
        add(id, `${where}텔레비전에 나오던 것은?`, { soccer: "축구", news: "뉴스", fish: "물고기", cartoon: "만화" }[pr.show], ["축구", "뉴스", "물고기", "만화", "날씨 예보"], f);
        break;
      case "frame":
        add(id, `${where}액자 속 그림은?`, { mountain: "산", sea: "바다", flower: "꽃" }[pr.scene], ["산", "바다", "꽃", "집", "해"], f);
        break;
      case "numberSign":
        add(id, `${where}번호판에 적힌 숫자는?`, `${pr.number}번`, Array.from({ length: 9 }, (_, i2) => `${i2 + 1}번`), f);
        break;
      case "board":
        add(id, `${where}칠판에 적힌 숫자는?`, `${pr.number}`, Array.from({ length: 12 }, () => String(10 + Math.floor(Math.random() * 90))), f);
        break;
      case "plant":
        add(id, `${where}화분에 핀 꽃의 색깔은?`, colorName(pr.flower), PROP_COLOR_NAMES, f);
        break;
      case "bed":
        add(id, `${where}침대 이불의 색깔은?`, colorName(pr.blanket), PROP_COLOR_NAMES, f);
        break;
      case "balloons":
        add(id, `${where}풍선 다발의 풍선은 모두 몇 개?`, `${pr.colors.length}개`, ["1개", "2개", "3개", "4개", "5개", "6개"], f);
        break;
      case "table":
        add(id, `${where}탁자 위에 있던 것은?`, { cake: "케이크", vase: "꽃병", laptop: "노트북", teapot: "주전자" }[pr.on], ["케이크", "꽃병", "노트북", "주전자", "어항"], f);
        break;
      case "bookshelf":
        add(id, `${where}책장에 꽂힌 책은 모두 몇 권?`, `${pr.books}권`, Array.from({ length: 8 }, (_, i2) => `${i2 + 2}권`), f);
        break;
      case "cart":
        add(id, `${where}쇼핑 카트에 담긴 상자는 몇 개?`, `${pr.items}개`, ["1개", "2개", "3개", "4개", "5개"], f);
        break;
      case "tree":
        add(id, `${where}나무에 열린 열매의 색깔은?`, colorName(pr.fruit), ["빨간색", "주황색", "노란색", "보라색", "초록색"], f);
        break;
      case "dog":
        add(id, `${where}강아지의 색깔은?`, colorName(pr.color), ANIMAL_COLOR_NAMES, f);
        break;
      case "cat":
        add(id, `${where}고양이의 색깔은?`, colorName(pr.color), ANIMAL_COLOR_NAMES, f);
        break;
      default:
        if ("color" in pr) add(id, `${where}${PROP_NAMES[pr.kind]}의 색깔은?`, colorName(pr.color), PROP_COLOR_NAMES, f);
    }
  });
  const present = [...new Set(scene.props.map((p) => PROP_NAMES[p.kind]))];
  if (present.length >= choiceCount - 1) {
    const pool = [...Object.values(PROP_NAMES).filter((n) => !present.includes(n)), ...PROP_ABSENT_EXTRA];
    const absent = pick(pool);
    qs.push({ id: "absent-thing", text: "그림에 없었던 물건은?", answer: absent, choices: shuffle([absent, ...shuffle(present).slice(0, choiceCount - 1)]), focus: [] });
  }
  return qs;
}
export function pickQuestions(all, count) {
  const byGroup = /* @__PURE__ */ new Map();
  for (const q of shuffle(all)) {
    const g = q.id.split("-")[0];
    if (!byGroup.has(g)) byGroup.set(g, []);
    byGroup.get(g).push(q);
  }
  const groups = shuffle([...byGroup.values()]);
  const out = [];
  while (out.length < Math.min(count, all.length)) {
    for (const g of groups) {
      const q = g.shift();
      if (q && out.length < count) out.push(q);
    }
  }
  return out;
}
