import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import ePub, { type Book, type Rendition } from "epubjs";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Moon,
  Palette,
  Sun,
  Sunset,
  Type,
} from "lucide-react";
import { Button } from "../ui/Button";
import { cn } from "../../lib/utils";

/** Paletas de leitura para o EPUB (o iframe é isolado, usa cores próprias). */
const THEMES = [
  { id: "claro", label: "Claro", bg: "#faf7f1", fg: "#2a2118", icon: Sun },
  { id: "sepia", label: "Sépia", bg: "#efe1bd", fg: "#463520", icon: Sunset },
  { id: "noite", label: "Noite", bg: "#15181d", fg: "#d5d9df", icon: Moon },
] as const;

type ThemeId = typeof THEMES[number]["id"];

const FLIP_MS = 430; // slide da folha ao trocar de página
const MIN_ZOOM = 0.8;
const MAX_ZOOM = 1.6;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function applyReaderTheme(rend: Rendition, theme: ThemeId, zoom: number) {
  const pal = THEMES.find((t) => t.id === theme) ?? THEMES[0];
  try {
    rend.themes.default({
      body: {
        background: pal.bg,
        color: pal.fg,
        "font-family": `'Iowan Old Style', 'Palatino Linotype', Georgia, serif`,
      },
      p: { "line-height": "1.7", "text-align": "justify" },
      a: { color: pal.fg },
    });
    rend.themes.fontSize(`${Math.round(zoom * 100)}%`);
  } catch {
    // temas são cosméticos: nunca derrubam o leitor
  }
}

/**
 * Leitor de EPUB (epub.js) com visual de livro: folha de papel, virada por
 * teclado/bordas/trackpad, slide da folha ao virar, temas claro/sépia/noite
 * e zoom de fonte. Não executa scripts do EPUB (iframe sandboxed).
 */
export default function EpubReader({
  data,
  title,
  initialProgress,
  onProgress,
}: {
  data: Uint8Array;
  title: string;
  /** 0–100, usado para restaurar a posição ao abrir. */
  initialProgress: number;
  onProgress: (percent: number) => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<Book | null>(null);
  const rendRef = useRef<Rendition | null>(null);
  const flipTimer = useRef<number | null>(null);
  const wheelLock = useRef(0);
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;

  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pct, setPct] = useState(
    Math.max(0, Math.min(100, Math.round(initialProgress)))
  );
  const [limits, setLimits] = useState({ start: true, end: false });
  const [themeId, setThemeId] = useState<ThemeId>("claro");
  const [zoom, setZoom] = useState(1);
  const [flip, setFlip] = useState<{ dir: "next" | "prev"; id: number } | null>(
    null
  );

  const theme = (THEMES.find((t) => t.id === themeId) ?? THEMES[0]) as
    | (typeof THEMES)[number]
    | undefined;
  const pal = (theme ?? THEMES[0]) as { bg: string; fg: string };

  // Cria livro + rendition uma vez por ebook.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let book: Book | null = null;
    let rend: Rendition | null = null;
    setError(null);
    setReady(false);

    (async () => {
      try {
        book = ePub(new Uint8Array(data).buffer as ArrayBuffer);
        bookRef.current = book;
        rend = book.renderTo(host, {
          width: "100%",
          height: "100%",
          flow: "paginated",
          manager: "default",
          // Conteúdo do EPUB nunca executa scripts dentro do app.
          allowScriptedContent: false,
        });
        rendRef.current = rend;
        applyReaderTheme(rend, "claro", 1);

        rend.on("relocated", (loc: unknown) => {
          const l = loc as {
            atStart?: boolean;
            atEnd?: boolean;
            start?: { cfi?: string; percentage?: number; displayed?: { page?: number; total?: number } };
          };
          setLimits({ start: !!l?.atStart, end: !!l?.atEnd });
          // Progresso: locations de livro inteiro; cai p/ o % da seção.
          let p: number | null = null;
          try {
            const cfi = l?.start?.cfi;
            const locations = (bookRef.current as unknown as {
              locations?: {
                percentageFromCfi?: (c: string) => number | null;
              };
            })?.locations;
            if (cfi && locations?.percentageFromCfi) {
              const v = locations.percentageFromCfi(cfi);
              if (typeof v === "number" && Number.isFinite(v)) p = v * 100;
            }
          } catch {
            p = null;
          }
          if (p == null) {
            const ls = Number(l?.start?.percentage ?? NaN);
            p = Number.isFinite(ls) ? ls * 100 : null;
          }
          if (p != null && p > 0) {
            const rounded = Math.round(Math.max(0, Math.min(100, p)));
            setPct(rounded);
            onProgressRef.current(rounded);
          }
        });
        void rend.display();
        if (disposed) return;
        setReady(true);
        // Locations: progresso % do livro inteiro + restaurar posição.
        try {
          await book.locations.generate(1024);
          if (disposed) return;
          const target = Math.max(0, Math.min(100, initialProgress));
          if (target > 0 && target < 100.0) {
            const cfi = book.locations.cfiFromPercentage(target / 100);
            if (cfi) void rend.display(cfi);
          }
        } catch {
          // locations é opcional: sem eles, o % vem por seção.
        }
      } catch (e) {
        if (!disposed) {
          setError((e as Error)?.message ?? "Falha ao abrir EPUB.");
        }
      }
    })();

    return () => {
      disposed = true;
      try {
        rend?.destroy();
      } catch {}
      try {
        book?.destroy();
      } catch {}
      rendRef.current = null;
      bookRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  // Reaplica tema/zoom ao mudar.
  useEffect(() => {
    const rend = rendRef.current;
    if (!rend) return;
    applyReaderTheme(rend, themeId, zoom);
  }, [themeId, zoom, ready]);

  // Mantém o rendition do tamanho da folha.
  useEffect(() => {
    const frame = frameRef.current;
    const rend = rendRef.current;
    if (!frame) return;
    const update = () => {
      const r = rendRef.current;
      if (!r) return;
      if (frame.clientWidth > 0 && frame.clientHeight > 0) {
        try {
          r.resize(frame.clientWidth, frame.clientHeight);
        } catch {}
      }
    };
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(frame);
    return () => ro.disconnect();
  }, [ready]);

  function turn(dir: "next" | "prev") {
    const rend = rendRef.current;
    if (!rend || !ready) return;
    if (dir === "prev" ? limits.start : limits.end) return;
    if (!prefersReducedMotion()) {
      setFlip({ dir, id: Date.now() });
      if (flipTimer.current) window.clearTimeout(flipTimer.current);
      flipTimer.current = window.setTimeout(() => setFlip(null), FLIP_MS);
    }
    void (dir === "next" ? rend.next() : rend.prev());
  }

  // Teclado: setas, PgUp/PgDn e espaço viram a folha.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      if (
        t &&
        (t.tagName === "INPUT" ||
          t.tagName === "TEXTAREA" ||
          t.tagName === "SELECT" ||
          t.isContentEditable)
      )
        return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const vai = e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ";
      const volta = e.key === "ArrowLeft" || e.key === "PageUp";
      if (!vai && !volta) return;
      e.preventDefault();
      turn(vai ? "next" : "prev");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, limits]);

  useEffect(
    () => () => {
      if (flipTimer.current) window.clearTimeout(flipTimer.current);
    },
    []
  );

  // Swipe horizontal (trackpad).
  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      const now = Date.now();
      if (Math.abs(e.deltaX) < 25 || now - wheelLock.current < 600) return;
      wheelLock.current = now;
      turn(e.deltaX > 0 ? "next" : "prev");
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ready, limits]
  );

  function cycleTheme() {
    const i = THEMES.findIndex((t) => t.id === themeId);
    const next = THEMES[(i + 1) % THEMES.length];
    setThemeId(next.id);
  }

  const ThemeIcon = THEMES.find((t) => t.id === themeId)?.icon ?? Sun;

  return (
    <div className="flex flex-1 min-h-0 flex-col">
      <div className="flex-none border-b border-border bg-card px-5 py-2 flex items-center justify-center gap-2">
        <Button
          variant="outline"
          size="sm"
          aria-label="Página anterior"
          disabled={!ready || limits.start}
          onClick={() => turn("prev")}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-xs text-muted-foreground tabular-nums">
          {ready ? `${pct}% lido` : "0% lido"}
        </span>
        <Button
          variant="outline"
          size="sm"
          aria-label="Próxima página"
          disabled={!ready || limits.end}
          onClick={() => turn("next")}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>

        <span className="w-px h-5 bg-border mx-1" aria-hidden />

        <Button
          variant="ghost"
          size="sm"
          aria-label="Diminuir fonte"
          disabled={zoom <= MIN_ZOOM + 0.01}
          onClick={() => setZoom((z) => Math.max(MIN_ZOOM, z / 1.15))}
        >
          <Type className="h-3.5 w-3.5" />
          <span className="text-[10px] font-semibold">−</span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          aria-label="Aumentar fonte"
          disabled={zoom >= MAX_ZOOM - 0.01}
          onClick={() => setZoom((z) => Math.min(MAX_ZOOM, z * 1.15))}
        >
          <Type className="h-4 w-4" />
          <span className="text-[10px] font-semibold">+</span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Tema: ${THEMES.find((t) => t.id === themeId)?.label}. Trocar tema`}
          title={`Tema: ${THEMES.find((t) => t.id === themeId)?.label}`}
          onClick={cycleTheme}
        >
          <ThemeIcon className="h-4 w-4" />
          <Palette className="h-3 w-3 opacity-60" />
        </Button>
      </div>

      <div className="relative flex-1 min-h-0 overflow-hidden bg-muted/30">
        {!ready && !error && (
          <div className="absolute inset-0 grid place-items-center text-muted-foreground">
            <div className="flex items-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" /> Montando o livro...
            </div>
          </div>
        )}
        {error && (
          <div className="text-destructive text-center max-w-md p-8">
            {error}
          </div>
        )}
        <div
          ref={frameRef}
          onWheel={handleWheel}
          className="absolute inset-3 overflow-hidden"
          style={{
            background: pal.bg,
            borderRadius: "2px 8px 8px 2px",
            boxShadow:
              "0 10px 30px -12px rgba(0,0,0,.45), -10px 0 18px -14px rgba(0,0,0,.5) inset",
          }}
        >
          <div ref={hostRef} className="absolute inset-0" />

          {/* Folha que desliza ao virar a página, revelando a nova por baixo. */}
          {flip && (
            <div
              key={flip.id}
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-0 z-10 motion-reduce:hidden",
                flip.dir === "next" ? "animate-page-out-next" : "animate-page-out-prev"
              )}
              style={
                {
                  background: pal.bg,
                  backgroundImage:
                    flip.dir === "next"
                      ? "linear-gradient(to right, rgba(0,0,0,0) 86%, rgba(0,0,0,0.10))"
                      : "linear-gradient(to left, rgba(0,0,0,0) 86%, rgba(0,0,0,0.10))",
                  boxShadow:
                    flip.dir === "next"
                      ? "10px 0 26px rgba(0,0,0,0.28)"
                      : "-10px 0 26px rgba(0,0,0,0.28)",
                } as CSSProperties
              }
            />
          )}
        </div>

        {/* Bordas clicáveis, como num livro impresso. */}
        {ready && (
          <>
            <button
              type="button"
              aria-label="Página anterior"
              disabled={limits.start}
              onClick={() => turn("prev")}
              className={cn(
                "absolute inset-y-3 left-3 z-20 w-[12%] transition-opacity",
                limits.start ? "cursor-default" : "cursor-pointer"
              )}
            >
              {!limits.start && (
                <span className="grid h-9 w-9 place-items-center rounded-full border border-border bg-background/85 text-foreground shadow opacity-0 transition-opacity duration-200 hover:opacity-100">
                  <ChevronLeft className="h-5 w-5" />
                </span>
              )}
            </button>
            <button
              type="button"
              aria-label="Próxima página"
              disabled={limits.end}
              onClick={() => turn("next")}
              className={cn(
                "absolute inset-y-3 right-3 z-20 w-[12%] transition-opacity",
                limits.end ? "cursor-default" : "cursor-pointer"
              )}
            >
              {!limits.end && (
                <span className="grid h-9 w-9 place-items-center rounded-full border border-border bg-background/85 text-foreground shadow opacity-0 transition-opacity duration-200 hover:opacity-100">
                  <ChevronRight className="h-5 w-5" />
                </span>
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
