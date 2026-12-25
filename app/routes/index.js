import { jsx, jsxs } from "../../vendor/react.js";
import { createFileRoute, Link, useNavigate } from "../shims/router.js";
import { Download, Moon, Sun, Youtube, VideoOff } from "../shims/lucide.js";
import { useEffect, useRef, useState } from "../../vendor/react.js";
import { useTheme } from "../hooks/use-theme.js";
import { VisitorCount } from "../components/VisitorCount.js";
import { Thumb, plateGradient } from "../components/GameIcons.js";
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
  "hidden-word": {
    show: "데블스 플랜",
    iconType: "devil",
    // 방송 영상 주소를 알게 되면 url에 넣어 주세요.
    episodes: [{ title: "데블스 플랜: 데드 어게인 5일차", url: null }]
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
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "두뇌 활동 게임" },
      { name: "description", content: "두뇌 활동을 위한 게임 모음 — 수 연산, 논리·추론, 공간·관찰, 탐험·기억 26가지 게임." },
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
      { kind: "crossmath", to: "/crossmath", label: "크로스매스", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "크로스매스", ...props }), tone: "accent" },
      { kind: "scale", to: "/scale", label: "저울 연산", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "저울 연산", ...props }), tone: "accent" },
      { kind: "memory", to: "/memory-math", label: "기억 연산", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "기억 연산", ...props }), tone: "primary" },
      { kind: "number-names", to: "/number-names", label: "영어 숫자 탐험", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "영어 숫자 탐험", ...props }), tone: "primary" },
      { kind: "apple-box", to: "/apple-box", label: "10 만들기", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "10 만들기", ...props }), tone: "success", gradient: "from-orange-400/20 via-transparent to-violet-400/20" }
    ]
  },
  {
    title: "논리·추론",
    games: [
      { kind: "gyul", to: "/gyul-hap", label: "결! 합!", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "결! 합!", ...props }), tone: "accent" },
      { kind: "prime", to: "/prime-hunt", label: "소수 찾기", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "소수 찾기", ...props }), tone: "success" },
      { kind: "mystery", to: "/mystery-sign", label: "미스터리 사인", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "미스터리 사인", ...props }), tone: "primary" },
      { kind: "mix-match", to: "/mix-match", label: "믹스 앤 매치", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "믹스 앤 매치", ...props }), tone: "primary" },
      { kind: "secret-code", to: "/secret-code", label: "비밀 코드", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "비밀 코드", ...props }), tone: "accent", gradient: "from-violet-400/20 via-transparent to-amber-300/20" },
      { kind: "sudoku", to: "/sudoku", label: "스도쿠", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "스도쿠", ...props }), tone: "primary" },
      { kind: "nonogram", to: "/nonogram", label: "노노그램", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "노노그램", ...props }), tone: "accent" },
      { kind: "hidden-word", to: "/hidden-word", label: "히든 워드", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "히든 워드", ...props }), tone: "success", gradient: "from-amber-300/20 via-transparent to-emerald-400/15", disabled: true }
    ]
  },
  {
    title: "공간·관찰",
    games: [
      { kind: "tangram", to: "/tangram", label: "칠교", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "칠교", ...props }), tone: "primary" },
      { kind: "marble", to: "/marble-puzzle", label: "구슬 퍼즐", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "구슬 퍼즐", ...props }), tone: "accent", gradient: "from-fuchsia-400/15 via-transparent to-amber-300/20" },
      { kind: "dobble", to: "/dobble", label: "같은 그림 찾기", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "같은 그림 찾기", ...props }), tone: "primary" },
      { kind: "color", to: "/color-code", label: "컬러 코드", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "컬러 코드", ...props }), tone: "accent" },
      { kind: "maze", to: "/maze-code", label: "미로 코드", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "미로 코드", ...props }), tone: "accent" },
      { kind: "cube-count", to: "/cube-count", label: "큐브 세기", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "큐브 세기", ...props }), tone: "primary" },
      { kind: "block-roll", to: "/block-roll", label: "블록 굴리기", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "블록 굴리기", ...props }), tone: "success", gradient: "from-orange-500/20 via-transparent to-slate-400/20" },
      { kind: "shape-count", to: "/shape-count", label: "도형 세기", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "도형 세기", ...props }), tone: "primary", gradient: "from-amber-400/20 via-transparent to-rose-400/15" },
      { kind: "parking", to: "/parking", label: "주차장 탈출", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "주차장 탈출", ...props }), tone: "primary" },
      { kind: "color-plate", to: "/color-plate", label: "숨은 숫자", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "숨은 숫자", ...props }), tone: "accent" }
    ]
  },
  {
    title: "탐험·기억",
    games: [
      { kind: "picture-match", to: "/picture-match", label: "짝 맞추기", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "짝 맞추기", ...props }), tone: "primary" },
      { kind: "memory-pieces", to: "/memory-pieces", label: "기억의 조각", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "기억의 조각", ...props }), tone: "accent", gradient: "from-teal-300/20 via-transparent to-violet-400/15", disabled: true },
      { kind: "flag-garland", to: "/flag-garland", label: "만국기", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "만국기", ...props }), tone: "accent", gradient: "from-rose-400/20 via-transparent to-sky-400/15" },
      { kind: "korea", to: "/korea-explorer", label: "대한민국 탐험", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "대한민국 탐험", ...props }), tone: "primary", gradient: "from-sky-400/20 via-transparent to-rose-400/15" },
      { kind: "globe", to: "/globe-explorer", label: "지구본 탐험", Icon: (props) => /* @__PURE__ */ jsx(Thumb, { title: "지구본 탐험", ...props }), tone: "accent", gradient: "from-sky-400/20 via-transparent to-emerald-400/15" }
    ]
  }
];
const CARD_BOX = { containerType: "inline-size" };
const ICON_BOX = { width: "62cqw", height: "62cqw", minWidth: 44, minHeight: 44 };
const LABEL_BOX = { fontSize: "clamp(13px, 9.5cqw, 26px)", marginTop: "2cqw" };
function GameCard({ game }) {
  const tv = TV_SHOWS[game.kind];
  const navigate = useNavigate();
  const taps = useRef({ n: 0, t: 0 });
  const secretTap = () => {
    const now = Date.now();
    taps.current.n = now - taps.current.t > 2e3 ? 1 : taps.current.n + 1;
    taps.current.t = now;
    if (taps.current.n >= 7) {
      taps.current.n = 0;
      void navigate({ to: game.to });
    }
  };
  if (game.disabled) {
    return /* @__PURE__ */ jsxs("div", { className: "relative", "aria-disabled": "true", title: "준비 중인 게임이에요", onClick: secretTap, children: [
      /* @__PURE__ */ jsxs("div", { className: "relative flex aspect-square cursor-not-allowed select-none flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-border p-2 opacity-55 grayscale", style: { ...CARD_BOX, background: plateGradient(game.label) }, children: [
        /* @__PURE__ */ jsx("div", { className: "shrink-0", style: ICON_BOX, children: /* @__PURE__ */ jsx(Thumb, { title: game.label, bare: true, className: "h-full w-full" }) }),
        /* @__PURE__ */ jsx("span", { className: "break-keep text-center font-extrabold leading-tight text-slate-800", style: LABEL_BOX, children: game.label })
      ] }),
      /* @__PURE__ */ jsx("span", { className: "absolute right-1.5 top-1.5 rounded-full border border-border bg-card px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground shadow-sm", children: "준비 중" })
    ] });
  }
  return /* @__PURE__ */ jsxs("div", { className: "group/card relative transition-transform duration-200 hover:-translate-y-1.5", children: [
    /* @__PURE__ */ jsxs(
      Link,
      {
        to: game.to,
        className: `group relative flex aspect-square cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-black/10 p-2 transition-all duration-200 hover:scale-105 hover:shadow-xl ${TONE_HOVER[game.tone]}`,
        style: { ...CARD_BOX, background: plateGradient(game.label) },
        children: [
          /* @__PURE__ */ jsx("div", { className: "relative shrink-0 transition-transform duration-200 group-hover:scale-110", style: ICON_BOX, children: /* @__PURE__ */ jsx(Thumb, { title: game.label, bare: true, className: "h-full w-full" }) }),
          /* @__PURE__ */ jsx("span", { className: "relative break-keep text-center font-extrabold leading-tight text-slate-800", style: LABEL_BOX, children: game.label })
        ]
      }
    ),
    tv && /* @__PURE__ */ jsxs(HoverCard, { openDelay: 100, closeDelay: 300, children: [
      /* @__PURE__ */ jsx(HoverCardTrigger, { asChild: true, children: /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          "aria-label": `${tv.show} 출처`,
          className: "absolute left-1.5 top-1.5 z-10 flex h-6 w-6 cursor-help items-center justify-center rounded-full border border-border/60 bg-card text-xs shadow-sm",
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
function InstallButton() {
  const [ev, setEv] = useState(null);
  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      setEv(e);
    };
    const onInstalled = () => setEv(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);
  if (!ev) return /* @__PURE__ */ jsx("span", { "aria-hidden": "true" });
  return /* @__PURE__ */ jsx("div", { className: "flex justify-start", children: /* @__PURE__ */ jsxs(
    "button",
    {
      onClick: () => {
        void ev.prompt();
        setEv(null);
      },
      className: "inline-flex cursor-pointer items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-2 text-sm font-bold text-primary transition-all hover:-translate-y-0.5 hover:shadow-lg sm:px-4",
      children: [
        /* @__PURE__ */ jsx(Download, { className: "h-4 w-4" }),
        /* @__PURE__ */ jsx("span", { className: "hidden sm:inline", children: "앱 설치" })
      ]
    }
  ) });
}
function Dashboard() {
  const { theme, toggle } = useTheme();
  const total = categories.reduce((n, c) => n + c.games.filter((g) => !g.disabled).length, 0);
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-background text-foreground", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-7xl px-3 py-3 sm:px-6 md:py-5", children: [
    /* @__PURE__ */ jsxs("header", { className: "mb-5 text-center", children: [
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-[1fr_auto_1fr] items-center gap-2", children: [
        /* @__PURE__ */ jsx(InstallButton, {}),
        /* @__PURE__ */ jsxs("h1", { className: "text-3xl font-extrabold tracking-tight md:text-4xl", children: [
          /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "mr-2", children: "🧠" }),
          "두뇌 활동 게임"
        ] }),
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
      /* @__PURE__ */ jsxs("p", { className: "mt-2 text-sm font-semibold text-muted-foreground", children: [
        "게임 ",
        total,
        "가지",
        /* @__PURE__ */ jsx(VisitorCount, {})
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "space-y-7", children: categories.map((category) => /* @__PURE__ */ jsxs("section", { "aria-label": category.title, children: [
      /* @__PURE__ */ jsxs("h2", { className: "mb-3 flex items-center gap-1.5 border-b border-border pb-2 text-lg font-bold text-foreground sm:text-xl", children: [
        category.title,
        /* @__PURE__ */ jsx("span", { className: "text-sm font-semibold text-muted-foreground", children: category.games.length })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7", children: category.games.map((game) => /* @__PURE__ */ jsx(GameCard, { game }, game.kind)) })
    ] }, category.title)) }),
    /* @__PURE__ */ jsx("footer", { className: "mt-10 flex justify-center pb-4", children: /* @__PURE__ */ jsx("span", { className: "inline-flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-4 py-1.5 text-xs font-semibold text-muted-foreground", children: "Made by 🧅 onion_mania" }) })
  ] }) });
}
