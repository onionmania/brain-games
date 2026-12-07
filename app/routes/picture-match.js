import { Fragment, jsx, jsxs } from "../../vendor/react.js";
import { Scoreboard } from "../components/Scoreboard.js";
import { playCorrect, playWrong } from "../lib/sfx.js";
import { StartButton, Toggle, optionClass, sectionLabelClass, CountPicker } from "../components/SetupUI.js";
import { createFileRoute } from "../shims/router.js";
import { useEffect, useRef, useState } from "../../vendor/react.js";
import { X, HelpCircle, Minus, Plus, RotateCcw } from "../shims/lucide.js";
import { ResultScreen } from "../components/ResultScreen.js";
import { GameTopBar, progressLabel } from "../components/GameTopBar.js";
import { HowToPlay } from "../components/HowToPlay.js";
import { pictureMatchDemo } from "../components/demos/picture-match.js";
import { Button } from "../components/ui/button.js";
import { SmartImg } from "../components/SmartImg.js";
import { Counter, PlayerNameInputs } from "../components/PlayerSetup.js";
import { FLAG_REGIONS, MAJOR_FLAG_CODES } from "../lib/flags.js";
const dino01 = new URL("../../assets/dinos/01-tyrannosaurus.webp", import.meta.url).href;
const dino02 = new URL("../../assets/dinos/02-triceratops.webp", import.meta.url).href;
const dino03 = new URL("../../assets/dinos/03-brachiosaurus.webp", import.meta.url).href;
const dino04 = new URL("../../assets/dinos/04-stegosaurus.webp", import.meta.url).href;
const dino05 = new URL("../../assets/dinos/05-pteranodon.webp", import.meta.url).href;
const dino06 = new URL("../../assets/dinos/06-velociraptor.webp", import.meta.url).href;
const dino07 = new URL("../../assets/dinos/07-spinosaurus.webp", import.meta.url).href;
const dino08 = new URL("../../assets/dinos/08-ankylosaurus.webp", import.meta.url).href;
const dino09 = new URL("../../assets/dinos/09-parasaurolophus.webp", import.meta.url).href;
const dino10 = new URL("../../assets/dinos/10-dilophosaurus.webp", import.meta.url).href;
const dino11 = new URL("../../assets/dinos/11-allosaurus.webp", import.meta.url).href;
const dino12 = new URL("../../assets/dinos/12-carnotaurus.webp", import.meta.url).href;
const dino13 = new URL("../../assets/dinos/13-iguanodon.webp", import.meta.url).href;
const dino14 = new URL("../../assets/dinos/14-diplodocus.webp", import.meta.url).href;
const dino15 = new URL("../../assets/dinos/15-protoceratops.webp", import.meta.url).href;
const dino16 = new URL("../../assets/dinos/16-pachycephalosaurus.webp", import.meta.url).href;
const dino17 = new URL("../../assets/dinos/17-gallimimus.webp", import.meta.url).href;
const dino18 = new URL("../../assets/dinos/18-corythosaurus.webp", import.meta.url).href;
const dino19 = new URL("../../assets/dinos/19-megalosaurus.webp", import.meta.url).href;
const dino20 = new URL("../../assets/dinos/20-therizinosaurus.webp", import.meta.url).href;
const dino21 = new URL("../../assets/dinos/21-mosasaurus.webp", import.meta.url).href;
const dino22 = new URL("../../assets/dinos/22-dimetrodon.webp", import.meta.url).href;
const dino23 = new URL("../../assets/dinos/23-struthiomimus.webp", import.meta.url).href;
const dino24 = new URL("../../assets/dinos/24-apatosaurus.webp", import.meta.url).href;
export const Route = createFileRoute("/picture-match")({
  head: () => ({
    meta: [
      { title: "짝 맞추기 — 두뇌 활동 게임" },
      { name: "description", content: "뒤집힌 카드의 짝을 찾는 기억력 게임. 그림과 그림, 그림과 이름을 짝지어 보세요." },
      { property: "og:title", content: "짝 맞추기 — 두뇌 활동 게임" },
      { property: "og:description", content: "뒤집힌 카드의 짝을 찾는 클래식 기억력 게임." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" }
    ]
  }),
  component: MemoryPairs
});
const LEVELS = [
  { id: 1, label: "입문", rows: 3, cols: 4 },
  { id: 2, label: "쉬움", rows: 4, cols: 5 },
  { id: 3, label: "보통", rows: 5, cols: 6 },
  { id: 4, label: "어려움", rows: 6, cols: 7 }
];
const pairsOf = (s) => s.split(" ").map((x) => x.split(":"));
const withEnglish = (source, english) => pairsOf(source).map(([face, name], i) => ({ face, name, english: english.split("|")[i] }));
const ANIMALS = withEnglish(
  "🦁:사자 🐸:개구리 🐙:문어 🐶:강아지 🐱:고양이 🐼:판다 🐨:코알라 🐯:호랑이 🐷:돼지 🐵:원숭이 🦊:여우 🐰:토끼 🐻:곰 🐔:닭 🐧:펭귄 🦄:유니콘 🐢:거북이 🦋:나비 🐳:고래 🦒:기린 🐘:코끼리 🦓:얼룩말 🦉:부엉이 🐝:꿀벌 🐊:악어 🦘:캥거루 🦔:고슴도치 🦩:플라밍고 🦜:앵무새 🐬:돌고래 🦈:상어 🐌:달팽이 🐞:무당벌레 🦀:게 🐮:소 🐴:말 🐑:양 🦌:사슴 🐹:햄스터 🦭:물범 🐍:뱀 🦇:박쥐",
  "Lion|Frog|Octopus|Dog|Cat|Panda|Koala|Tiger|Pig|Monkey|Fox|Rabbit|Bear|Chicken|Penguin|Unicorn|Turtle|Butterfly|Whale|Giraffe|Elephant|Zebra|Owl|Bee|Crocodile|Kangaroo|Hedgehog|Flamingo|Parrot|Dolphin|Shark|Snail|Ladybug|Crab|Cow|Horse|Sheep|Deer|Hamster|Seal|Snake|Bat"
);
const FOOD = withEnglish(
  "🍎:사과 🍕:피자 🍉:수박 🍌:바나나 🍇:포도 🍓:딸기 🍒:체리 🍑:복숭아 🍍:파인애플 🥝:키위 🍔:햄버거 🍟:감자튀김 🌭:핫도그 🍩:도넛 🍪:쿠키 🍰:케이크 🧁:컵케이크 🍦:아이스크림 🥕:당근 🌽:옥수수 🍙:주먹밥 🍣:초밥 🥐:크루아상 🍋:레몬 🍐:배 🍊:귤 🥑:아보카도 🍅:토마토 🥦:브로콜리 🍆:가지 🥔:감자 🧀:치즈 🥚:달걀 🍞:식빵 🥞:팬케이크 🍫:초콜릿 🍬:사탕 🍭:막대사탕 🥨:프레첼 🌮:타코 🍜:라면 🥟:만두",
  "Apple|Pizza|Watermelon|Banana|Grapes|Strawberry|Cherry|Peach|Pineapple|Kiwi|Hamburger|French Fries|Hot Dog|Donut|Cookie|Cake|Cupcake|Ice Cream|Carrot|Corn|Rice Ball|Sushi|Croissant|Lemon|Pear|Tangerine|Avocado|Tomato|Broccoli|Eggplant|Potato|Cheese|Egg|Bread|Pancake|Chocolate|Candy|Lollipop|Pretzel|Taco|Ramen|Dumpling"
);
const CONTINENTS = [
  { key: "all", label: "전세계" },
  { key: "major", label: "전세계(주요국가)" },
  { key: "asia", label: "아시아" },
  { key: "europe", label: "유럽" },
  { key: "africa", label: "아프리카" },
  { key: "americas-oceania", label: "아메리카 & 오세아니아" }
];
const ALL_FLAGS = Object.values(FLAG_REGIONS).flat();
const flagsFor = (continent) => {
  const pool = continent === "all" ? ALL_FLAGS : continent === "major" ? ALL_FLAGS.filter((f) => MAJOR_FLAG_CODES.includes(f.code)) : FLAG_REGIONS[continent];
  return pool.map((f) => ({ name: f.name, english: f.english, face: `https://flagcdn.com/w160/${f.code}.png` }));
};
const pokeImg = (id) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
const POKEMON = pairsOf("25:피카츄 1:이상해씨 4:파이리 7:꼬부기 39:푸린 52:나옹 54:고라파덕 133:이브이 143:잠만보 150:뮤츠 151:뮤 94:팬텀 131:라프라스 129:잉어킹 130:갸라도스 6:리자몽 9:거북왕 3:이상해꽃 152:치코리타 155:브케인 158:리아코 175:토게피 196:에브이 197:블래키 26:라이츄 35:삐삐 37:식스테일 58:가디 63:캐이시 66:알통몬 74:꼬마돌 79:야돈 92:고오스 104:탕구리 113:럭키 147:미뇽 149:망나뇽 172:피츄 183:마릴 245:스이쿤 249:루기아 448:루카리오").map(([id, name]) => ({ face: pokeImg(Number(id)), name }));
const DINOS = [
  { face: dino01, name: "티라노사우루스", english: "Tyrannosaurus" },
  { face: dino02, name: "트리케라톱스", english: "Triceratops" },
  { face: dino03, name: "브라키오사우루스", english: "Brachiosaurus" },
  { face: dino04, name: "스테고사우루스", english: "Stegosaurus" },
  { face: dino05, name: "프테라노돈", english: "Pteranodon" },
  { face: dino06, name: "벨로키랍토르", english: "Velociraptor" },
  { face: dino07, name: "스피노사우루스", english: "Spinosaurus" },
  { face: dino08, name: "안킬로사우루스", english: "Ankylosaurus" },
  { face: dino09, name: "파라사우롤로푸스", english: "Parasaurolophus" },
  { face: dino10, name: "딜로포사우루스", english: "Dilophosaurus" },
  { face: dino11, name: "알로사우루스", english: "Allosaurus" },
  { face: dino12, name: "카르노타우루스", english: "Carnotaurus" },
  { face: dino13, name: "이구아노돈", english: "Iguanodon" },
  { face: dino14, name: "디플로도쿠스", english: "Diplodocus" },
  { face: dino15, name: "프로토세라톱스", english: "Protoceratops" },
  { face: dino16, name: "파키케팔로사우루스", english: "Pachycephalosaurus" },
  { face: dino17, name: "갈리미무스", english: "Gallimimus" },
  { face: dino18, name: "코리토사우루스", english: "Corythosaurus" },
  { face: dino19, name: "메갈로사우루스", english: "Megalosaurus" },
  { face: dino20, name: "테리지노사우루스", english: "Therizinosaurus" },
  { face: dino21, name: "모사사우루스", english: "Mosasaurus" },
  { face: dino22, name: "디메트로돈", english: "Dimetrodon" },
  { face: dino23, name: "스트루티오미무스", english: "Struthiomimus" },
  { face: dino24, name: "아파토사우루스", english: "Apatosaurus" }
];
const THEMES = [
  { key: "animals", label: "동물", icon: "🦁" },
  { key: "food", label: "과일/음식", icon: "🍎" },
  { key: "dinos", label: "공룡", icon: "🦖" },
  { key: "pokemon", label: "포켓몬", icon: pokeImg(25) },
  { key: "flags", label: "세계 국기", icon: "🇰🇷" }
];
const isUrl = (s) => s.startsWith("http") || s.startsWith("/");
function items(theme, continent = "all") {
  return theme === "animals" ? ANIMALS : theme === "food" ? FOOD : theme === "flags" ? flagsFor(continent) : theme === "dinos" ? DINOS : POKEMON;
}
function preloadCardImages(cards) {
  const sources = [...new Set(cards.filter((card) => isUrl(card.face)).map((card) => card.face))];
  return Promise.all(sources.map((source) => new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve();
    image.onerror = () => resolve();
    image.src = source;
  }))).then(() => void 0);
}
function shuffle(a) {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
function buildDeck(theme, continent, pairs, matchingMode, language) {
  const picks = shuffle(items(theme, continent)).slice(0, pairs);
  return shuffle(picks.flatMap((it) => {
    const base = { pairId: it.face, face: it.face, name: language === "en" ? it.english ?? it.name : it.name, flipped: false, matched: false };
    return [{ ...base, kind: "image" }, { ...base, kind: matchingMode === "pair-link" ? "text" : "image" }];
  })).map((it, id) => ({ ...it, id }));
}
function FittingName({ name }) {
  const box = useRef(null);
  const [size, setSize] = useState(12);
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const measure = () => {
      const width = element.clientWidth - 8;
      const height = element.clientHeight - 8;
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      if (!context || width <= 0 || height <= 0) return;
      const maxSize = Math.min(34, height * 0.5);
      context.font = `800 ${maxSize}px ${getComputedStyle(element).fontFamily}`;
      const textWidth = context.measureText(name).width;
      setSize(Math.max(1, Math.min(maxSize, maxSize * width / Math.max(textWidth, 1))));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [name]);
  return /* @__PURE__ */ jsx("div", { ref: box, className: "flex h-full w-full items-center justify-center overflow-hidden p-1 text-center font-extrabold text-foreground", children: /* @__PURE__ */ jsx("span", { style: { fontSize: `${size}px` }, className: "block max-w-full whitespace-nowrap leading-none", children: name }) });
}
function CardContent({ card, showName, isFlag }) {
  if (card.kind === "text") return /* @__PURE__ */ jsx(FittingName, { name: card.name });
  return /* @__PURE__ */ jsxs("div", { className: "flex h-full w-full flex-col items-center justify-center gap-2 overflow-hidden p-2 [container-type:size]", "data-card-content": true, "data-show-name": showName, children: [
    /* @__PURE__ */ jsx("div", { "data-card-picture": true, className: `flex w-full min-h-0 shrink-0 items-center justify-center ${showName ? "h-[65%]" : "h-full"}`, children: isUrl(card.face) ? /* @__PURE__ */ jsx(SmartImg, { src: card.face, label: card.name, alt: "", draggable: false, className: `h-full object-contain ${isFlag ? "w-3/4 rounded shadow" : "w-full"}` }) : /* @__PURE__ */ jsx("span", { className: "flex h-full w-full items-center justify-center text-[min(4.5rem,58cqh)] leading-none", children: card.face }) }),
    showName && /* @__PURE__ */ jsx("span", { className: "max-w-full shrink-0 truncate text-[min(1.1rem,12cqh)] font-bold leading-tight", children: card.name })
  ] });
}
function MemoryPairs() {
  const [phase, setPhase] = useState("setup");
  const [levelId, setLevelId] = useState(1);
  const [theme, setTheme] = useState("animals");
  const [continent, setContinent] = useState("all");
  const [matchingMode, setMatchingMode] = useState("identical");
  const [language, setLanguage] = useState("ko");
  const [players, setPlayers] = useState(1);
  const [numRounds, setNumRounds] = useState(5);
  const [playerNames, setPlayerNames] = useState(["", ""]);
  const [showNames, setShowNames] = useState(false);
  const [infoTheme, setInfoTheme] = useState(null);
  const [infoContinent, setInfoContinent] = useState(null);
  const [flash, setFlash] = useState(null);
  const [deck, setDeck] = useState([]);
  const [deckGeneration, setDeckGeneration] = useState(0);
  const [open, setOpen] = useState([]);
  const [locked, setLocked] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [scores, setScores] = useState([]);
  const [turn, setTurn] = useState(0);
  const [moves, setMoves] = useState(0);
  const [round, setRound] = useState(1);
  const timer = useRef(null);
  const preparationId = useRef(0);
  const preparingRef = useRef(false);
  const level = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
  const displayName = (i) => playerNames[i]?.trim() || `참가자 ${i + 1}`;
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const newRound = async () => {
    if (timer.current) clearTimeout(timer.current);
    const currentPreparation = preparationId.current + 1;
    preparationId.current = currentPreparation;
    const nextDeck = buildDeck(theme, continent, level.rows * level.cols / 2, matchingMode, language);
    preparingRef.current = true;
    setLocked(true);
    setPreparing(true);
    setDeck([]);
    setOpen([]);
    setMoves(0);
    setFlash(null);
    await preloadCardImages(nextDeck);
    if (preparationId.current !== currentPreparation) return;
    setDeckGeneration(currentPreparation);
    setDeck(nextDeck);
    preparingRef.current = false;
    setPreparing(false);
    setLocked(false);
  };
  const start = () => {
    newRound();
    setScores(Array(players).fill(0));
    setTurn(0);
    setRound(1);
    setPhase("play");
  };
  const advanceRound = () => {
    newRound();
    setRound((r) => r + 1);
  };
  const flip = (idx) => {
    if (preparingRef.current || locked || deck.every((card) => card.matched)) return;
    const c = deck[idx];
    if (!c || c.flipped || c.matched) return;
    const nextDeck = deck.map((d, i) => i === idx ? { ...d, flipped: true } : d);
    const nextOpen = [...open, idx];
    setDeck(nextDeck);
    if (nextOpen.length < 2) {
      setOpen(nextOpen);
      return;
    }
    setMoves((m) => m + 1);
    const [a, b] = nextOpen;
    setOpen([]);
    setLocked(true);
    if (nextDeck[a].pairId === nextDeck[b].pairId && (matchingMode === "identical" || nextDeck[a].kind !== nextDeck[b].kind)) {
      playCorrect();
      setFlash({ ids: [a, b], ok: true });
      timer.current = setTimeout(() => {
        setDeck((d) => d.map((x, i) => i === a || i === b ? { ...x, matched: true } : x));
        setScores((s) => s.map((v, i) => i === turn ? v + 1 : v));
        setFlash(null);
        setLocked(false);
      }, 900);
    } else {
      playWrong();
      setFlash({ ids: [a, b], ok: false });
      timer.current = setTimeout(() => {
        setFlash(null);
        setDeck((d) => d.map((x, i) => i === a || i === b ? { ...x, flipped: false } : x));
        setTurn((t) => (t + 1) % players);
        setLocked(false);
      }, 1e3);
    }
  };
  const done = deck.length > 0 && deck.every((c) => c.matched);
  const best = Math.max(0, ...scores);
  if (phase === "setup") {
    const opt = (active) => `h-auto ${optionClass(active)}`;
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background text-foreground", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-3xl px-4 py-6 md:py-10", children: [
      /* @__PURE__ */ jsx(GameTopBar, { title: "짝 맞추기", setup: true }),
      /* @__PURE__ */ jsx("div", { className: "mb-4 mt-8", children: /* @__PURE__ */ jsx(HowToPlay, { demo: pictureMatchDemo, children: "뒤집힌 카드의 짝을 기억하고 맞추는 클래식 두뇌 게임입니다." }) }),
      /* @__PURE__ */ jsxs("section", { className: "mb-4 rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
        /* @__PURE__ */ jsx(Counter, { label: "참가자 수", value: players, min: 1, max: 8, onChange: setPlayers }),
        /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "참가자는 최대 8명까지 참여 가능합니다." }),
        /* @__PURE__ */ jsx(PlayerNameInputs, { count: players, names: playerNames, onChange: setPlayerNames })
      ] }),
      /* @__PURE__ */ jsxs("section", { className: "mb-4 rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
        /* @__PURE__ */ jsx("h2", { className: sectionLabelClass, children: "매칭 방식" }),
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
          /* @__PURE__ */ jsx(Button, { type: "button", variant: null, "aria-pressed": matchingMode === "identical", className: `${opt(matchingMode === "identical")}`, onClick: () => setMatchingMode("identical"), children: "그림+그림" }),
          /* @__PURE__ */ jsx(Button, { type: "button", variant: null, "aria-pressed": matchingMode === "pair-link", className: `${opt(matchingMode === "pair-link")}`, onClick: () => setMatchingMode("pair-link"), children: "그림+이름" })
        ] }),
        matchingMode === "identical" && /* @__PURE__ */ jsxs("div", { className: "mt-3 grid grid-cols-2 gap-3", children: [
          /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2 rounded-xl border border-border bg-background/40 p-3 text-sm font-semibold", children: [
            "카드 이름 함께 표시",
            /* @__PURE__ */ jsx(Toggle, { label: "카드 이름 함께 표시", checked: showNames, onChange: setShowNames })
          ] }) }),
          /* @__PURE__ */ jsx("div", {})
        ] }),
        matchingMode === "pair-link" && /* @__PURE__ */ jsxs("div", { className: "mt-3 grid grid-cols-2 gap-3", children: [
          /* @__PURE__ */ jsx("div", {}),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
              /* @__PURE__ */ jsx(Button, { type: "button", variant: null, "aria-pressed": language === "ko", className: `${opt(language === "ko")}`, onClick: () => setLanguage("ko"), children: "한국어" }),
              /* @__PURE__ */ jsx(Button, { type: "button", variant: null, "aria-pressed": language === "en", className: `${opt(language === "en")}`, onClick: () => setLanguage("en"), children: "영어" })
            ] }),
            theme === "pokemon" && /* @__PURE__ */ jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "포켓몬은 한국어 이름으로 표시됩니다." })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsx("section", { className: "mb-4 rounded-2xl border border-border bg-card p-4 shadow-sm", children: /* @__PURE__ */ jsx(CountPicker, { value: numRounds, onChange: setNumRounds, infinite: 0 }) }),
      /* @__PURE__ */ jsxs("section", { className: "mb-4 rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
        /* @__PURE__ */ jsx("h2", { className: sectionLabelClass, children: "게임판 크기" }),
        /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2 md:grid-cols-4", children: LEVELS.map((l) => /* @__PURE__ */ jsx(Button, { type: "button", variant: null, "aria-pressed": levelId === l.id, className: opt(levelId === l.id), onClick: () => setLevelId(l.id), children: /* @__PURE__ */ jsxs("span", { className: "block", children: [
          /* @__PURE__ */ jsx("span", { className: "block", children: l.label }),
          /* @__PURE__ */ jsxs("span", { className: "mt-0.5 block text-[11px] font-medium text-muted-foreground", children: [
            l.rows,
            " × ",
            l.cols
          ] })
        ] }) }, l.id)) })
      ] }),
      /* @__PURE__ */ jsxs("section", { className: "mb-4 rounded-2xl border border-border bg-card p-4 shadow-sm", children: [
        /* @__PURE__ */ jsx("h2", { className: sectionLabelClass, children: "테마" }),
        /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5", children: THEMES.map((t) => /* @__PURE__ */ jsxs("div", { className: "relative", children: [
          /* @__PURE__ */ jsxs(Button, { type: "button", variant: null, "aria-pressed": theme === t.key, className: `${opt(theme === t.key)} w-full flex-col`, onClick: () => setTheme(t.key), children: [
            /* @__PURE__ */ jsx("div", { className: "flex h-10 items-center justify-center text-3xl", children: t.key === "flags" ? /* @__PURE__ */ jsx(SmartImg, { src: "https://flagcdn.com/w160/kr.png", alt: "대한민국 국기", className: "h-9 w-12 object-contain" }) : isUrl(t.icon) ? /* @__PURE__ */ jsx(SmartImg, { src: t.icon, fallback: "⚡", alt: "", className: "h-12 w-12 object-contain" }) : t.icon }),
            t.label
          ] }),
          /* @__PURE__ */ jsx(Button, { type: "button", variant: null, "aria-label": `${t.label} 목록 보기`, onClick: () => {
            setInfoContinent(null);
            setInfoTheme(t.key);
          }, className: "absolute right-2 top-2 h-7 w-7 cursor-pointer rounded-full p-1 text-muted-foreground transition-all hover:-translate-y-1 hover:shadow-md motion-reduce:hover:translate-y-0", children: /* @__PURE__ */ jsx(HelpCircle, { className: "h-5 w-5" }) })
        ] }, t.key)) }),
        theme === "flags" && /* @__PURE__ */ jsxs("div", { className: "mt-4 rounded-xl border border-border bg-background/40 p-3 sm:p-4", children: [
          /* @__PURE__ */ jsx("h3", { className: "mb-3 text-sm font-bold text-muted-foreground", children: "대상 대륙" }),
          /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-2", children: CONTINENTS.map((region) => /* @__PURE__ */ jsxs("div", { className: `flex min-w-0 items-center justify-center rounded-full border px-2 transition-all hover:-translate-y-1 hover:shadow-md motion-reduce:hover:translate-y-0 ${continent === region.key ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground"}`, children: [
            /* @__PURE__ */ jsxs(Button, { type: "button", variant: null, "aria-pressed": continent === region.key, onClick: () => setContinent(region.key), className: "h-full min-h-11 min-w-0 cursor-pointer gap-1 rounded-full px-0 py-2 text-xs font-bold whitespace-normal sm:text-sm", children: [
              /* @__PURE__ */ jsx("span", { className: "min-w-0 break-keep", children: region.label }),
              /* @__PURE__ */ jsx("span", { className: "shrink-0 text-xs font-semibold", children: flagsFor(region.key).length })
            ] }),
            /* @__PURE__ */ jsx(Button, { type: "button", variant: null, "aria-label": `${region.label} 국기 목록 보기`, title: `${region.label} 국기 목록 보기`, onClick: () => {
              setInfoContinent(region.key);
              setInfoTheme("flags");
            }, className: `h-7 w-7 shrink-0 cursor-pointer rounded-full p-1 ${continent === region.key ? "text-primary-foreground" : "text-muted-foreground"}`, children: /* @__PURE__ */ jsx(HelpCircle, { className: "h-5 w-5" }) })
          ] }, region.key)) })
        ] })
      ] }),
      infoTheme && /* @__PURE__ */ jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-background/70 p-4 backdrop-blur-sm", onClick: () => setInfoTheme(null), children: /* @__PURE__ */ jsxs("div", { className: "animate-scale-in max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-border bg-card p-6 shadow-2xl", onClick: (e) => e.stopPropagation(), children: [
        /* @__PURE__ */ jsxs("div", { className: "mb-4 flex items-center justify-between", children: [
          /* @__PURE__ */ jsxs("h3", { className: "text-2xl font-extrabold", children: [
            THEMES.find((t) => t.key === infoTheme)?.label,
            infoTheme === "flags" ? ` · ${CONTINENTS.find((c) => c.key === (infoContinent ?? continent))?.label}` : "",
            " · ",
            items(infoTheme, infoContinent ?? continent).length,
            "개"
          ] }),
          /* @__PURE__ */ jsx("button", { type: "button", "aria-label": "닫기", onClick: () => setInfoTheme(null), className: "cursor-pointer rounded-full border border-border p-2 hover:shadow-lg", children: /* @__PURE__ */ jsx(X, { className: "h-4 w-4" }) })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6", children: items(infoTheme, infoContinent ?? continent).map((it) => /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center gap-1 rounded-xl border border-border bg-background p-2", children: [
          /* @__PURE__ */ jsx("div", { className: "flex h-14 items-center justify-center text-4xl", children: isUrl(it.face) ? /* @__PURE__ */ jsx(SmartImg, { src: it.face, alt: it.name, className: "max-h-14 max-w-full object-contain" }) : it.face }),
          /* @__PURE__ */ jsx("div", { className: "text-center text-xs font-semibold", children: it.name })
        ] }, it.name)) })
      ] }) }),
      /* @__PURE__ */ jsx(StartButton, { onClick: start })
    ] }) });
  }
  if (phase === "finished") {
    return /* @__PURE__ */ jsx(ResultScreen, { title: "짝 맞추기", scores, displayName, onNewGame: () => setPhase("setup") });
  }
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background text-foreground", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-[1700px] px-4 py-6", children: [
    /* @__PURE__ */ jsx("div", { className: "mb-4", children: /* @__PURE__ */ jsx(
      GameTopBar,
      {
        title: "짝 맞추기",
        onBack: () => setPhase("setup"),
        onEnd: () => setPhase("finished"),
        right: /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsxs("span", { className: "rounded-full bg-muted px-3 py-1 text-sm font-semibold", children: [
            "시도 ",
            moves,
            "회"
          ] }),
          /* @__PURE__ */ jsxs("button", { type: "button", onClick: start, className: "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:bg-secondary hover:shadow-md", children: [
            /* @__PURE__ */ jsx(RotateCcw, { className: "h-4 w-4" }),
            " 다시 하기"
          ] })
        ] })
      }
    ) }),
    /* @__PURE__ */ jsxs("div", { className: `grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_280px] ${preparing ? "pointer-events-none" : ""}`, "aria-busy": preparing, children: [
      /* @__PURE__ */ jsx("div", { className: "mx-auto w-full min-w-0", style: { maxWidth: `min(100%, calc((100vh - 200px) * ${level.cols / level.rows} * 4 / 3))` }, children: preparing ? /* @__PURE__ */ jsx("div", { className: "flex min-h-[50vh] items-center justify-center rounded-2xl border border-border bg-card text-sm font-bold text-muted-foreground", children: "카드 준비 중…" }) : /* @__PURE__ */ jsxs(
        "div",
        {
          className: "grid gap-2 md:gap-3",
          style: { gridTemplateColumns: `2.5rem repeat(${level.cols}, minmax(0,1fr))` },
          children: [
            /* @__PURE__ */ jsx("div", {}),
            Array.from({ length: level.cols }, (_, c) => /* @__PURE__ */ jsx("div", { className: "text-center text-2xl font-extrabold text-[var(--coord-label)]", children: String.fromCharCode(65 + c) }, `h${c}`)),
            Array.from({ length: level.rows }, (_, r) => [
              /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center text-2xl font-extrabold text-[var(--coord-label)]", children: r + 1 }, `r${r}`),
              ...Array.from({ length: level.cols }, (_2, c) => {
                const idx = r * level.cols + c;
                const card = deck[idx];
                const up = card.flipped || card.matched;
                const fl = flash?.ids.includes(idx) ? flash.ok ? "flash-ok" : "flash-bad" : "";
                return /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => flip(idx),
                    disabled: preparing || locked,
                    className: "aspect-[4/3] cursor-pointer [perspective:800px]",
                    "aria-label": `${String.fromCharCode(65 + c)}${r + 1}`,
                    children: /* @__PURE__ */ jsxs("div", { className: `relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d] ${up ? "[transform:rotateY(180deg)]" : "hover:scale-105"}`, children: [
                      /* @__PURE__ */ jsx("div", { className: "absolute inset-0 flex items-center justify-center rounded-xl border-2 border-primary/40 bg-gradient-to-br from-primary to-accent text-3xl font-black text-primary-foreground shadow-md [backface-visibility:hidden]", children: "?" }),
                      /* @__PURE__ */ jsx(
                        "div",
                        {
                          className: `absolute inset-0 flex items-center justify-center rounded-xl border-4 bg-card shadow-md [backface-visibility:hidden] [transform:rotateY(180deg)] ${card.matched ? "border-success opacity-70" : "border-border"} ${fl}`,
                          children: /* @__PURE__ */ jsx(CardContent, { card, showName: matchingMode === "identical" && showNames, isFlag: theme === "flags" })
                        }
                      )
                    ] })
                  },
                  `${deckGeneration}-${card.id}`
                );
              })
            ])
          ]
        }
      ) }),
      /* @__PURE__ */ jsxs("aside", { className: "flex flex-col gap-4", children: [
        /* @__PURE__ */ jsx("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: /* @__PURE__ */ jsx(Scoreboard, { scores, displayName, current: done ? null : turn, progress: progressLabel(round, numRounds || Infinity, "문제") }) }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-4 shadow-[var(--shadow-card)] md:p-5", children: [
          /* @__PURE__ */ jsx("h3", { className: "mb-2 text-sm font-bold uppercase tracking-wider text-muted-foreground", children: "현재 차례" }),
          /* @__PURE__ */ jsx("div", { className: "mb-3 rounded-xl bg-primary/10 px-3 py-2 text-center text-lg font-extrabold text-primary", children: displayName(turn) }),
          /* @__PURE__ */ jsx("p", { className: "text-center text-xs font-semibold text-muted-foreground", children: done ? "문제 완료" : locked ? "카드 확인 중" : open.length === 1 ? "두 번째 카드를 선택하세요" : "카드를 선택하세요" }),
          /* @__PURE__ */ jsx("p", { className: "mt-3 text-xs text-muted-foreground", children: "정답 시 계속 진행, 오답 시 다음 차례로 넘어갑니다." })
        ] })
      ] })
    ] }),
    done && /* @__PURE__ */ jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-background/70 backdrop-blur-sm", children: /* @__PURE__ */ jsxs("div", { className: "animate-scale-in rounded-3xl border border-border bg-card p-8 text-center shadow-2xl", children: [
      /* @__PURE__ */ jsx("div", { className: "mb-2 text-5xl", children: "🎉" }),
      /* @__PURE__ */ jsx("h2", { className: "mb-2 text-3xl font-extrabold", children: numRounds === 0 || round < numRounds ? `${round}번 문제 완료!` : "모두 찾았어요!" }),
      /* @__PURE__ */ jsxs("p", { className: "mb-4 text-muted-foreground", children: [
        moves,
        "회 시도 · ",
        round,
        "/",
        numRounds || "∞",
        "문제"
      ] }),
      numRounds !== 0 && round >= numRounds && /* @__PURE__ */ jsxs("p", { className: "mb-6 text-lg font-bold", children: [
        "🏆 ",
        scores.map((s, i) => s === best ? displayName(i) : null).filter(Boolean).join(", "),
        " 승리!"
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex justify-center gap-3", children: [
        /* @__PURE__ */ jsx("button", { type: "button", onClick: numRounds === 0 || round < numRounds ? advanceRound : () => setPhase("finished"), className: "cursor-pointer rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground hover:shadow-lg", children: numRounds === 0 || round < numRounds ? "다음 문제" : "결과 보기" }),
        (numRounds === 0 || round < numRounds) && /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setPhase("finished"), className: "cursor-pointer rounded-xl border border-border px-6 py-3 font-bold hover:shadow-lg", children: "게임 종료" })
      ] })
    ] }) })
  ] }) });
}
function Slider({ label, value, min, max, showLabel = true, onChange }) {
  return /* @__PURE__ */ jsxs("div", { children: [
    showLabel && /* @__PURE__ */ jsx("label", { className: "mb-2 block text-sm font-semibold", children: label }),
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ jsx("button", { type: "button", "aria-label": `${label} 줄이기`, onClick: () => onChange(Math.max(min, value - 1)), disabled: value <= min, className: "inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border bg-card transition-all hover:scale-105 hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40", children: /* @__PURE__ */ jsx(Minus, { className: "h-4 w-4" }) }),
      /* @__PURE__ */ jsx("input", { type: "range", "aria-label": label, min, max, value, onChange: (e) => onChange(Number(e.target.value)), className: "min-w-0 flex-1 accent-primary" }),
      /* @__PURE__ */ jsx("div", { className: "inline-flex h-11 w-14 shrink-0 items-center justify-center rounded-xl border border-border bg-background/60 text-2xl font-extrabold", children: value }),
      /* @__PURE__ */ jsx("button", { type: "button", "aria-label": `${label} 늘리기`, onClick: () => onChange(Math.min(max, value + 1)), disabled: value >= max, className: "inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border bg-card transition-all hover:scale-105 hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40", children: /* @__PURE__ */ jsx(Plus, { className: "h-4 w-4" }) })
    ] })
  ] });
}
