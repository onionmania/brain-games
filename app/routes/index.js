import { jsx, jsxs } from "../../vendor/react.js";
import { createFileRoute, Link } from "../shims/router.js";
import { Moon, Sun, Youtube, VideoOff } from "../shims/lucide.js";
import { useTheme } from "../hooks/use-theme.js";
import { NumberNamesIcon, MixMatchIcon, MazeIcon, PrimeHuntIcon, ColorCodeIcon, TangramIcon, GyulHapIcon, MemoryIcon, ScaleIcon, GlobeGameIcon, CrossmathIcon, PictureMatchIcon, DobbleIcon, KoreaIcon, MysteryIcon, CubeCountIcon, MarblePuzzleIcon, MemoryPiecesIcon, FlagGarlandIcon, SecretCodeIcon, AppleBoxIcon } from "../components/GameIcons.js";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../components/ui/hover-card.js";
const TV_SHOWS = {
  "cube-count": {
    show: "데블스 플랜",
    iconType: "devil",
    // 방송 영상 주소를 알게 되면 url에 넣어 주세요.
    episodes: [{ title: "데블스 플랜 시즌3", url: null }]
  },
  "secret-code": {
    show: "데블스 플랜",
    iconType: "devil",
    // 방송 영상 주소를 알게 되면 url에 넣어 주세요.
    episodes: [{ title: "데블스 플랜 시즌3 (유배지 매치)", url: null }]
  },
  "flag-garland": {
    show: "데블스 플랜",
    iconType: "devil",
    // 방송 영상 주소를 알게 되면 url에 넣어 주세요.
    episodes: [{ title: "데블스 플랜 시즌3 5일차", url: null }]
  },
  "memory-pieces": {
    show: "데블스 플랜",
    iconType: "devil",
    episodes: [{ title: "데블스 플랜 시즌1 4화", url: "https://www.youtube.com/watch?v=Uf3I0oEFTPk" }]
  },
  "mix-match": {
    show: "피의 게임",
    iconType: "blood",
    episodes: [
      { title: "피의 게임 시즌3 14화", url: "https://youtu.be/OJPBjjZryOc?si=Nwm2AggiKEGSxZ-X" },
      { title: "피의 게임 시즌X 8화", url: "https://youtu.be/OLlIQldm2IQ?si=kWJFMK1XdlRsRetN" }
    ]
  },
  scale: {
    show: "더 지니어스",
    iconType: "garnet",
    episodes: [{ title: "더 지니어스 시즌4 10화", url: "https://youtu.be/rRmLxf9MkMo?si=VcfrqM48MxLK0r30" }]
  },
  memory: {
    show: "더 지니어스",
    iconType: "garnet",
    episodes: [
      { title: "더 지니어스 시즌3 12화", url: "https://youtu.be/mG4BBRBJT2U?si=eFXY2zIzYbgRXfpt" },
      { title: "더 지니어스 시즌4 4화", url: "https://youtu.be/1_WOsnzCYrA?si=WB4dYBnvMtGfCaFu" }
    ]
  },
  gyul: {
    show: "더 지니어스",
    iconType: "garnet",
    episodes: [
      { title: "더 지니어스 시즌1 12화", url: "https://youtu.be/LSucnD1jYMo?si=35HNai9nEUbTXr5B" },
      { title: "더 지니어스 시즌4 8화", url: "https://youtu.be/SnHpPGLOF4Y?si=HoM3M266ox2QTK4Z" }
    ]
  },
  mystery: {
    show: "더 지니어스",
    iconType: "garnet",
    episodes: [{ title: "더 지니어스 시즌4 12화", url: "https://youtu.be/-1q53cyODt4?si=fskTwBZKu8ke3B1f" }]
  },
  tangram: {
    show: "더 지니어스",
    iconType: "garnet",
    episodes: [{ title: "더 지니어스 시즌4 10화", url: "https://youtu.be/ONZTx6xdU3c?si=5HqdyACmZ8aykDYm&t=199" }]
  },
  prime: {
    show: "대학전쟁",
    iconType: "college",
    episodes: [{ title: "대학전쟁 시즌1 1화", url: "https://youtu.be/L7hpxFfwmS8?si=L9FMkDRFQsTaFmSa" }]
  },
  maze: {
    show: "피의 게임",
    iconType: "blood",
    episodes: [
      { title: "피의 게임 시즌2 7화", url: "https://youtu.be/MxcxsZmNz44?si=ymSnUzxw_4NWS5lK&t=895" },
      { title: "피의 게임 시즌3 4화", url: null }
    ]
  }
};
const SHOW_ICON = { garnet: "💎", blood: "🩸", college: "🎓", devil: "😈" };
const SHOW_LEGEND = [
  { icon: SHOW_ICON.garnet, name: "더 지니어스" },
  { icon: SHOW_ICON.blood, name: "피의 게임" },
  { icon: SHOW_ICON.devil, name: "데블스 플랜" },
  { icon: SHOW_ICON.college, name: "대학전쟁" }
];
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "두뇌 활동 게임" },
      { name: "description", content: "두뇌 활동을 위한 게임 모음 — 수 연산, 논리·추론, 공간·관찰, 탐험·기억 20가지 게임." },
      { property: "og:title", content: "두뇌 활동 게임" },
      { property: "og:description", content: "수·연산, 논리·추론, 공간·관찰, 탐험·기억 게임을 즐겨보세요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }
    ]
  }),
  component: Dashboard
});
const TONE_HOVER = {
  primary: "hover:border-primary hover:shadow-primary/40",
  accent: "hover:border-accent hover:shadow-accent/40",
  success: "hover:border-success hover:shadow-success/40"
};
const TONE_GRADIENT = {
  primary: "from-primary/15 via-transparent to-accent/10",
  accent: "from-accent/15 via-transparent to-primary/10",
  success: "from-success/15 via-transparent to-destructive/10"
};
const categories = [
  {
    title: "수 연산",
    games: [
      { kind: "crossmath", to: "/crossmath", label: "크로스매스", Icon: CrossmathIcon, tone: "accent" },
      { kind: "scale", to: "/scale", label: "저울 연산", Icon: ScaleIcon, tone: "accent" },
      { kind: "memory", to: "/memory-math", label: "기억 연산", Icon: MemoryIcon, tone: "primary" },
      { kind: "number-names", to: "/number-names", label: "영어 숫자 탐험", Icon: NumberNamesIcon, tone: "primary" },
      { kind: "apple-box", to: "/apple-box", label: "10 만들기", Icon: AppleBoxIcon, tone: "success", gradient: "from-orange-400/20 via-transparent to-violet-400/20" }
    ]
  },
  {
    title: "논리·추론",
    games: [
      { kind: "gyul", to: "/gyul-hap", label: "결! 합!", Icon: GyulHapIcon, tone: "accent" },
      { kind: "prime", to: "/prime-hunt", label: "소수 찾기", Icon: PrimeHuntIcon, tone: "success" },
      { kind: "mystery", to: "/mystery-sign", label: "미스터리 사인", Icon: MysteryIcon, tone: "primary" },
      { kind: "mix-match", to: "/mix-match", label: "믹스 앤 매치", Icon: MixMatchIcon, tone: "primary" },
      { kind: "secret-code", to: "/secret-code", label: "비밀 코드", Icon: SecretCodeIcon, tone: "accent", gradient: "from-violet-400/20 via-transparent to-amber-300/20" }
    ]
  },
  {
    title: "공간·관찰",
    games: [
      { kind: "tangram", to: "/tangram", label: "칠교", Icon: TangramIcon, tone: "primary" },
      { kind: "marble", to: "/marble-puzzle", label: "구슬 퍼즐", Icon: MarblePuzzleIcon, tone: "accent", gradient: "from-fuchsia-400/15 via-transparent to-amber-300/20" },
      { kind: "dobble", to: "/dobble", label: "같은 그림 찾기", Icon: DobbleIcon, tone: "primary" },
      { kind: "color", to: "/color-code", label: "컬러 코드", Icon: ColorCodeIcon, tone: "accent" },
      { kind: "maze", to: "/maze-code", label: "미로 코드", Icon: MazeIcon, tone: "accent" },
      { kind: "cube-count", to: "/cube-count", label: "큐브 세기", Icon: CubeCountIcon, tone: "primary" }
    ]
  },
  {
    title: "탐험·기억",
    games: [
      { kind: "picture-match", to: "/picture-match", label: "짝 맞추기", Icon: PictureMatchIcon, tone: "primary" },
      { kind: "memory-pieces", to: "/memory-pieces", label: "기억의 조각", Icon: MemoryPiecesIcon, tone: "accent", gradient: "from-teal-300/20 via-transparent to-violet-400/15", disabled: true },
      { kind: "flag-garland", to: "/flag-garland", label: "만국기", Icon: FlagGarlandIcon, tone: "accent", gradient: "from-rose-400/20 via-transparent to-sky-400/15" },
      { kind: "korea", to: "/korea-explorer", label: "대한민국 탐험", Icon: KoreaIcon, tone: "primary", gradient: "from-sky-400/20 via-transparent to-rose-400/15" },
      { kind: "globe", to: "/globe-explorer", label: "지구본 탐험", Icon: GlobeGameIcon, tone: "accent", gradient: "from-sky-400/20 via-transparent to-emerald-400/15" }
    ]
  }
];
function GameCard({ game }) {
  const tv = TV_SHOWS[game.kind];
  const { Icon } = game;
  if (game.disabled) {
    return /* @__PURE__ */ jsxs("div", { className: "relative", "aria-disabled": "true", title: "준비 중인 게임이에요", children: [
      /* @__PURE__ */ jsxs("div", { className: "relative block aspect-square cursor-not-allowed select-none overflow-hidden rounded-2xl border border-dashed border-border bg-muted/40 px-2 py-3 opacity-55 grayscale sm:p-4 lg:p-5", children: [
        /* @__PURE__ */ jsx(Icon, { className: "absolute left-1/2 top-[40%] h-[62px] w-[62px] shrink-0 -translate-x-1/2 -translate-y-1/2 text-foreground sm:h-[70px] sm:w-[70px] lg:h-[88px] lg:w-[88px]" }),
        /* @__PURE__ */ jsx("span", { className: "absolute inset-x-1 top-[76%] -translate-y-1/2 break-keep text-center text-lg font-extrabold leading-tight text-foreground sm:text-xl lg:text-2xl", children: game.label })
      ] }),
      /* @__PURE__ */ jsx("span", { className: "absolute right-2.5 top-2.5 rounded-full border border-border bg-card px-2 py-0.5 text-xs font-bold text-muted-foreground shadow-sm", children: "준비 중" })
    ] });
  }
  return /* @__PURE__ */ jsxs("div", { className: "group/card relative transition-transform duration-200 hover:-translate-y-1.5", children: [
    /* @__PURE__ */ jsxs(
      Link,
      {
        to: game.to,
        className: `group relative block aspect-square cursor-pointer overflow-hidden rounded-2xl border border-border bg-card px-2 py-3 transition-all duration-200 hover:scale-105 hover:shadow-xl sm:p-4 lg:p-5 ${TONE_HOVER[game.tone]}`,
        children: [
          /* @__PURE__ */ jsx("div", { className: `absolute inset-0 bg-gradient-to-br opacity-70 transition-opacity duration-200 group-hover:opacity-100 ${game.gradient ?? TONE_GRADIENT[game.tone]}` }),
          /* @__PURE__ */ jsx(Icon, { className: "absolute left-1/2 top-[40%] h-[62px] w-[62px] shrink-0 -translate-x-1/2 -translate-y-1/2 text-foreground drop-shadow-md transition-transform duration-200 group-hover:scale-110 sm:h-[70px] sm:w-[70px] lg:h-[88px] lg:w-[88px]" }),
          /* @__PURE__ */ jsx("span", { className: "absolute inset-x-1 top-[76%] -translate-y-1/2 break-keep text-center text-lg font-extrabold leading-tight text-foreground sm:text-xl lg:text-2xl", children: game.label })
        ]
      }
    ),
    tv && /* @__PURE__ */ jsxs(HoverCard, { openDelay: 100, closeDelay: 300, children: [
      /* @__PURE__ */ jsx(HoverCardTrigger, { asChild: true, children: /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          "aria-label": `${tv.show} 출처`,
          className: "absolute left-2.5 top-2.5 z-10 flex h-7 w-7 cursor-help items-center justify-center rounded-full border border-border/60 bg-card text-sm shadow-sm",
          children: SHOW_ICON[tv.iconType]
        }
      ) }),
      /* @__PURE__ */ jsx(
        HoverCardContent,
        {
          side: "top",
          className: "flex w-auto flex-col gap-1.5 whitespace-nowrap rounded-lg border bg-popover px-3 py-2 text-sm font-bold text-popover-foreground shadow-lg",
          children: tv.episodes.map(
            (ep) => ep.url ? /* @__PURE__ */ jsxs(
              "a",
              {
                href: ep.url,
                target: "_blank",
                rel: "noopener noreferrer",
                className: "flex items-center gap-1.5 transition-colors hover:text-primary hover:underline",
                children: [
                  /* @__PURE__ */ jsx(Youtube, { className: "h-4 w-4 shrink-0 text-youtube", "aria-hidden": "true" }),
                  ep.title
                ]
              },
              ep.title
            ) : /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1.5 text-muted-foreground", children: [
              /* @__PURE__ */ jsx(VideoOff, { className: "h-4 w-4 shrink-0", "aria-hidden": "true" }),
              ep.title
            ] }, ep.title)
          )
        }
      )
    ] })
  ] });
}
function Dashboard() {
  const { theme, toggle } = useTheme();
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background text-foreground", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-6xl px-4 py-4 sm:px-6 md:py-6", children: [
    /* @__PURE__ */ jsxs("header", { className: "mb-8 text-center", children: [
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-[1fr_auto_1fr] items-center gap-2", children: [
        /* @__PURE__ */ jsx("span", { "aria-hidden": "true" }),
        /* @__PURE__ */ jsx("h1", { className: "text-3xl font-extrabold tracking-tight md:text-5xl", children: "두뇌 활동 게임" }),
        /* @__PURE__ */ jsx("div", { className: "flex justify-end", children: /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: toggle,
            "aria-label": theme === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환",
            className: "inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:scale-105 hover:shadow-lg sm:px-4",
            children: [
              theme === "dark" ? /* @__PURE__ */ jsx(Sun, { className: "h-4 w-4" }) : /* @__PURE__ */ jsx(Moon, { className: "h-4 w-4" }),
              /* @__PURE__ */ jsx("span", { className: "hidden sm:inline", children: theme === "dark" ? "라이트 모드" : "다크 모드" })
            ]
          }
        ) })
      ] }),
      /* @__PURE__ */ jsx("p", { className: "mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-semibold text-muted-foreground sm:text-sm", children: SHOW_LEGEND.map((s) => /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1", children: [
        /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: s.icon }),
        s.name
      ] }, s.name)) })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "space-y-12", children: categories.map((category) => /* @__PURE__ */ jsxs("section", { "aria-label": category.title, children: [
      /* @__PURE__ */ jsx("h2", { className: "mb-5 border-b border-border pb-3 text-xl font-bold text-foreground sm:text-2xl", children: category.title }),
      /* @__PURE__ */ jsx("div", { className: "mx-auto grid grid-cols-2 gap-3 sm:max-w-[80%] sm:grid-cols-3 sm:gap-4 lg:grid-cols-4", children: category.games.map((game) => /* @__PURE__ */ jsx(GameCard, { game }, game.kind)) })
    ] }, category.title)) }),
    /* @__PURE__ */ jsx("footer", { className: "mt-12 flex justify-center pb-4", children: /* @__PURE__ */ jsx("span", { className: "inline-flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-4 py-1.5 text-xs font-semibold text-muted-foreground", children: "Made by 🧅 onion_mania" }) })
  ] }) });
}
