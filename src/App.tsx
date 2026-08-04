import { type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  BadgeInfo,
  Car,
  ChevronRight,
  Database,
  Gauge,
  Info,
  Layers3,
  MousePointer2,
  Music2,
  Pause,
  Play,
  Radar,
  Search,
  SlidersHorizontal,
  Sparkles,
  TriangleAlert,
  X
} from "lucide-react";
import type { Filters, SoundItem } from "./types";
import TopNav from "./components/TopNav";
import LiquidEther from "./components/LiquidEther/LiquidEther";
import ParticleText from "./components/ParticleText/ParticleText";
import ShinyText from "./components/ShinyText/ShinyText";

const primaryCategories = ["警告音", "信息提示音", "操作反馈音", "状态提示音", "氛围音"];
const liquidEtherColors = ["#69cee0", "#7ac4a1", "#3DD68C"];

const emptyFilters: Filters = {
  primaryCategory: "",
  secondaryCategory: "",
  spaceAttribute: "",
  dynamicAttribute: "",
  brand: "",
  model: "",
  source: ""
};

const filterLabels: Record<keyof Filters, string> = {
  primaryCategory: "一级分类",
  secondaryCategory: "二级分类",
  spaceAttribute: "空间属性",
  dynamicAttribute: "动态属性",
  brand: "品牌",
  model: "车型",
  source: "音效来源"
};

const visibleFilterKeys: Array<keyof Filters> = [
  "primaryCategory",
  "secondaryCategory",
  "spaceAttribute",
  "dynamicAttribute",
  "brand"
];

function viewFromLocation() {
  return window.location.pathname.startsWith("/search") ? "library" : "overview";
}

function App() {
  const [sounds, setSounds] = useState<SoundItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [activeView, setActiveView] = useState<"overview" | "library">(() => viewFromLocation());
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [selectedSound, setSelectedSound] = useState<SoundItem | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    fetch("/sounds.json")
      .then((response) => {
        if (!response.ok) {
          throw new Error(`sounds.json 加载失败：${response.status}`);
        }
        return response.json();
      })
      .then((data: SoundItem[]) => setSounds(data))
      .catch((error: Error) => setLoadError(error.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  useEffect(() => {
    function applyLocationState() {
      const nextView = viewFromLocation();
      const params = new URLSearchParams(window.location.search);
      setActiveView(nextView);
      if (nextView === "library") {
        setQuery(params.get("query") ?? "");
        const category = params.get("category");
        setFilters((current) => ({ ...current, primaryCategory: category ?? current.primaryCategory }));
      }
    }

    applyLocationState();
    window.addEventListener("popstate", applyLocationState);
    return () => window.removeEventListener("popstate", applyLocationState);
  }, []);

  const stats = useMemo(() => {
    return primaryCategories.map((category) => ({
      category,
      count: sounds.filter((sound) => sound.primaryCategory === category).length
    }));
  }, [sounds]);

  const filterOptions = useMemo(() => {
    const optionMap = {} as Record<keyof Filters, string[]>;
    (Object.keys(emptyFilters) as Array<keyof Filters>).forEach((key) => {
      optionMap[key] = Array.from(new Set(sounds.map((sound) => sound[key]).filter(Boolean))).sort();
    });
    return optionMap;
  }, [sounds]);

  const filteredSounds = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const searchableFields: Array<keyof SoundItem> = [
      "id",
      "name",
      "brand",
      "model",
      "primaryCategory",
      "secondaryCategory",
      "tertiaryCategory"
    ];

    return sounds.filter((sound) => {
      const matchesQuery =
        !normalizedQuery ||
        searchableFields.some((field) =>
          String(sound[field] ?? "")
            .toLowerCase()
            .includes(normalizedQuery)
        );

      const matchesFilters = (Object.keys(filters) as Array<keyof Filters>).every((key) => {
        return !filters[key] || sound[key] === filters[key];
      });

      return matchesQuery && matchesFilters;
    });
  }, [filters, query, sounds]);

  function updateFilter(key: keyof Filters, value: string) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function resetFilters() {
    setFilters(emptyFilters);
    setQuery("");
  }

  function navigateTo(view: "overview" | "library", options?: { query?: string; primaryCategory?: string }) {
    const params = new URLSearchParams();
    if (options?.query) {
      params.set("query", options.query);
    }
    if (options?.primaryCategory) {
      params.set("category", options.primaryCategory);
    }

    const nextUrl = view === "overview" ? "/" : `/search${params.toString() ? `?${params.toString()}` : ""}`;
    window.history.pushState(null, "", nextUrl);
    setActiveView(view);

    if (view === "overview") {
      return;
    }
    if (options?.query !== undefined) {
      setQuery(options.query);
      setFilters(emptyFilters);
    }
    if (options?.primaryCategory) {
      setQuery("");
      setFilters((current) => ({ ...current, primaryCategory: options.primaryCategory ?? current.primaryCategory }));
    }
  }

  function togglePlayback(sound: SoundItem) {
    if (playingId === sound.id) {
      audioRef.current?.pause();
      setPlayingId(null);
      return;
    }

    audioRef.current?.pause();
    const audio = new Audio(sound.audioUrl);
    audioRef.current = audio;
    audio.play().then(() => setPlayingId(sound.id)).catch(() => setPlayingId(null));
    audio.onended = () => setPlayingId(null);
  }

  const activeFiltersCount = visibleFilterKeys.filter((key) => Boolean(filters[key])).length + (query.trim() ? 1 : 0);

  return (
    <main className="home-portal-bg min-h-screen overflow-hidden text-white">
      <div className="liquid-ether-backdrop" aria-hidden="true">
        <LiquidEther
          mouseForce={20}
          cursorSize={100}
          isViscous={false}
          viscous={30}
          colors={liquidEtherColors}
          autoDemo
          autoSpeed={0.3}
          autoIntensity={2.7}
          isBounce={false}
          resolution={0.5}
        />
        <span className="liquid-ether-shade" />
      </div>
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-5 sm:px-6 lg:px-8">
        <TopNav activeView={activeView} onNavigate={navigateTo} />

        {loadError && (
          <div className="mt-6 rounded-lg border border-red-300/30 bg-red-950/40 p-4 text-sm text-red-100">
            {loadError}
          </div>
        )}

        {activeView === "overview" ? (
          <Overview
            sounds={sounds}
            stats={stats}
            loading={loading}
            onSearch={(keyword) => {
              navigateTo("library", { query: keyword });
            }}
            onOpenLibrary={(primaryCategory) => {
              navigateTo("library", primaryCategory ? { primaryCategory } : undefined);
            }}
          />
        ) : (
          <Library
            sounds={filteredSounds}
            allCount={sounds.length}
            query={query}
            setQuery={setQuery}
            filters={filters}
            filterOptions={filterOptions}
            updateFilter={updateFilter}
            resetFilters={resetFilters}
            activeFiltersCount={activeFiltersCount}
            playingId={playingId}
            onTogglePlayback={togglePlayback}
            onOpenDetail={setSelectedSound}
            loading={loading}
          />
        )}
      </div>

      {selectedSound && <DetailModal sound={selectedSound} onClose={() => setSelectedSound(null)} />}
    </main>
  );
}

type OverviewProps = {
  sounds: SoundItem[];
  stats: { category: string; count: number }[];
  loading: boolean;
  onSearch: (keyword: string) => void;
  onOpenLibrary: (primaryCategory?: string) => void;
};

function Overview({ sounds, stats, loading, onSearch, onOpenLibrary }: OverviewProps) {
  const [homeSearch, setHomeSearch] = useState("");
  const totalSamples = sounds.length || 12;
  const countFor = (category: string, fallback: number) => {
    const stat = stats.find((item) => item.category === category);
    return sounds.length ? stat?.count ?? 0 : fallback;
  };
  const categoryCards = [
    { code: "W", name: "警告音", english: "Warning Sounds", count: countFor("警告音", 4), icon: TriangleAlert, color: "#ff4757", tile: "from-[#ff4757]/25 to-[#ff4757]/[0.125]", glow: "hover:shadow-[0_16px_50px_rgba(255,71,87,.18)]" },
    { code: "I", name: "信息提示音", english: "Information Sounds", count: countFor("信息提示音", 2), icon: Info, color: "#5352ed", tile: "from-[#5352ed]/25 to-[#5352ed]/[0.125]", glow: "hover:shadow-[0_16px_50px_rgba(83,82,237,.18)]" },
    { code: "O", name: "操作反馈音", english: "Operation Feedback", count: countFor("操作反馈音", 2), icon: MousePointer2, color: "#00d2d3", tile: "from-[#00d2d3]/25 to-[#00d2d3]/[0.125]", glow: "hover:shadow-[0_16px_50px_rgba(0,210,211,.18)]" },
    { code: "S", name: "状态提示音", english: "Status Sounds", count: countFor("状态提示音", 2), icon: Activity, color: "#ff6348", tile: "from-[#ff6348]/25 to-[#ff6348]/[0.125]", glow: "hover:shadow-[0_16px_50px_rgba(255,99,72,.18)]" },
    { code: "A", name: "氛围音", english: "Ambient Sounds", count: countFor("氛围音", 2), icon: Music2, color: "#a29bfe", tile: "from-[#a29bfe]/25 to-[#a29bfe]/[0.125]", glow: "hover:shadow-[0_16px_50px_rgba(162,155,254,.18)]" }
  ];

  function submitHomeSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(homeSearch.trim());
  }

  return (
    <section className="relative flex flex-1 flex-col items-center px-0 pb-16 pt-6 text-center">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <span className="home-star left-[9%] top-[16%]" />
        <span className="home-star left-[18%] top-[48%]" />
        <span className="home-star left-[72%] top-[18%]" />
        <span className="home-star left-[88%] top-[42%]" />
        <span className="home-star left-[57%] top-[8%]" />
        <span className="home-star left-[38%] top-[70%]" />
      </div>

      <div className="mt-20 max-w-[1232px]">
        <h1 className="text-[44px] font-bold leading-tight tracking-normal sm:text-[60px]">
          <ShinyText
            text="智能座舱音效数据库"
            speed={2.4}
            color="#cbd5e1"
            shineColor="#ffffff"
            spread={120}
          />
        </h1>
        <ParticleText
          className="home-particle-title mt-1"
          text="Intelligent Cockpit Sound Database"
          particleSize={2.2}
          density={4}
          color="#f8fafc"
          highlightColor="#3DD68C"
          scatter={190}
          gatherDuration={1600}
          stagger={420}
          pointerRepel={42}
          repelRadius={120}
          idleDrift={0.8}
          maxParticles={5200}
          textScaleY={1.5}
          fitWidthRatio={0.98}
          trigger="mount"
          fontSize="clamp(4.5rem, 6.5vw, 6rem)"
          fontWeight={800}
          fontFamily="inherit"
          glow
        />
        <p className="mx-auto mt-6 max-w-[672px] text-center text-[18px] leading-[29.25px] text-[#99a1af]">
          基于分类编码体系的智能座舱音效样本管理平台
          <br />
          Make by FYY
        </p>
      </div>

      <div className="mt-8 flex flex-col items-center">
        <div className="flex h-[56px] items-center justify-center">
          <ShinyText
            className="text-[28px] leading-[40px]"
            text="数据库总样本数"
            speed={2.4}
            color="#7f8998"
            shineColor="#f8fafc"
            spread={120}
          />
        </div>
        <ParticleText
          className="home-particle-number mt-1"
          text={loading ? "--" : String(totalSamples)}
          particleSize={2.2}
          density={4}
          color="#f8fafc"
          highlightColor="#3DD68C"
          scatter={190}
          gatherDuration={1600}
          stagger={420}
          pointerRepel={42}
          repelRadius={120}
          idleDrift={0.8}
          trigger="mount"
          fontSize="clamp(5rem, 13vw, 9rem)"
          fontWeight={800}
          fontFamily="inherit"
          glow
        />
        <div className="mt-2 flex items-center justify-center gap-3">
          <span className="text-[21px] leading-[31px] text-[#6a7282]">Total Sound Samples</span>
          <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-normal leading-5 text-[#d1d5dc] backdrop-blur-xl">
            Beta · 1.0
          </span>
        </div>
      </div>

      <form
        onSubmit={submitHomeSearch}
        className="relative mt-10 flex h-[88px] w-full max-w-[1024px] items-center gap-4 rounded-[21px] border border-white/20 bg-white/10 pl-8 pr-3 shadow-[0_13px_20px_-4px_rgba(0,0,0,.1),0_5px_8px_-5px_rgba(0,0,0,.1)] backdrop-blur-xl before:absolute before:inset-0 before:-z-10 before:rounded-[21px] before:bg-gradient-to-r before:from-[#3dd68c]/20 before:to-[#00bc7d]/20 before:blur-[32px]"
      >
        <Search className="h-[27px] w-[27px] shrink-0 text-[#99a1af]" />
        <input
          value={homeSearch}
          onChange={(event) => setHomeSearch(event.target.value)}
          placeholder="输入音效编码、名称、品牌或车型"
          className="min-w-0 flex-1 bg-transparent text-left text-[21px] text-white outline-none placeholder:text-[#99a1af]"
        />
        <button
          className="h-16 rounded-[19px] bg-[linear-gradient(119deg,rgba(61,214,140,.15)_4.5%,rgba(32,112,73,.1)_91%)] px-7 text-[21px] font-medium text-white shadow-[0_13px_20px_rgba(0,0,0,.1),0_5px_8px_rgba(0,0,0,.1)] transition hover:bg-[#3dd68c]/20"
          type="submit"
        >
          搜索
        </button>
      </form>

      <div className="mt-[92px] w-full max-w-[1232px] text-left">
        <h3 className="text-2xl font-bold leading-8 text-white">音效分类浏览</h3>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {categoryCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.name}
                onClick={() => onOpenLibrary(card.name)}
                className={`group relative h-[227px] rounded-3xl border border-white/20 bg-white/[0.05] p-6 text-left transition duration-300 hover:-translate-y-1 hover:border-white/35 ${card.glow}`}
              >
                <div className={`absolute right-6 top-6 grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br shadow-[0_10px_15px_rgba(0,0,0,.1),0_4px_6px_rgba(0,0,0,.1)] ${card.tile}`}>
                  <Icon className="h-8 w-8" style={{ color: card.color }} />
                </div>
                <div className="text-4xl font-bold leading-10" style={{ color: card.color }}>
                  {card.code}
                </div>
                <div className="mt-3 text-lg font-bold leading-7 text-white">{card.name}</div>
                <div className="mt-2 text-sm leading-5 text-[#99a1af]">{card.english}</div>
                <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="text-xs leading-4 text-[#6a7282]">样本数</span>
                  <div className="text-2xl font-bold leading-8 text-white">{card.count}</div>
                </div>
              </button>
            );
          })}
        </div>
        <div className="mt-10 border-t border-white/10 pt-6 text-center text-sm text-[#6a7282]">Make by FYY</div>
      </div>
    </section>
  );
}

function Metric({ icon: Icon, label, value }: { icon: typeof Database; label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-cockpit-line bg-white/[0.045] p-4 shadow-insetGlow backdrop-blur-xl">
      <Icon className="h-5 w-5 text-cockpit-green" />
      <div className="mt-4 truncate text-2xl font-semibold text-white">{value}</div>
      <div className="mt-1 text-sm text-cockpit-dim">{label}</div>
    </div>
  );
}

type LibraryProps = {
  sounds: SoundItem[];
  allCount: number;
  query: string;
  setQuery: (query: string) => void;
  filters: Filters;
  filterOptions: Record<keyof Filters, string[]>;
  updateFilter: (key: keyof Filters, value: string) => void;
  resetFilters: () => void;
  activeFiltersCount: number;
  playingId: string | null;
  onTogglePlayback: (sound: SoundItem) => void;
  onOpenDetail: (sound: SoundItem) => void;
  loading: boolean;
};

function Library(props: LibraryProps) {
  const quickTags = ["W0203", "A0101", "AT-M09", "氛围音", "警告音"];
  const currentCategory = props.filters.primaryCategory || "全部分类";

  return (
    <section className="relative flex-1 pb-14 pt-4">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <span className="home-star left-[8%] top-[18%]" />
        <span className="home-star left-[68%] top-[10%]" />
        <span className="home-star left-[92%] top-[36%]" />
        <span className="home-star left-[24%] top-[78%]" />
      </div>

      <div className="mx-auto max-w-[1232px]">
        <div className="animate-fade-up">
          <div className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm leading-5 text-[#d1d5dc] backdrop-blur-xl">
            Sound Database · Search
          </div>
          <div className="mt-6">
            <h2 className="text-[42px] font-bold leading-tight tracking-normal text-[#e5e7eb]">音效样本检索</h2>
            <h1 className="mt-1 bg-gradient-to-r from-[#3dd68c] via-[#00d492] to-[#00d5be] bg-clip-text text-[46px] font-bold leading-tight tracking-normal text-transparent sm:text-[56px]">
              Sound Sample Retrieval
            </h1>
            <p className="mt-4 max-w-[680px] text-[18px] leading-[29px] text-[#99a1af]">
              通过编码、分类、品牌、车型快速定位智能座舱音效样本
            </p>
          </div>
        </div>

        <div className="animate-fade-up mt-9" style={{ animationDelay: "90ms" }}>
          <div className="relative flex h-[72px] w-full items-center gap-4 rounded-[18px] border border-white/20 bg-white/10 pl-7 pr-2 shadow-[0_13px_20px_-4px_rgba(0,0,0,.1),0_5px_8px_-5px_rgba(0,0,0,.1)] backdrop-blur-xl before:absolute before:inset-0 before:-z-10 before:rounded-[18px] before:bg-gradient-to-r before:from-[#3dd68c]/20 before:to-[#00bc7d]/20 before:blur-[30px] focus-within:border-[#3dd68c]/60 focus-within:shadow-[0_0_38px_rgba(61,214,140,.18)]">
            <Search className="h-[24px] w-[24px] shrink-0 text-[#99a1af]" />
            <input
              value={props.query}
              onChange={(event) => props.setQuery(event.target.value)}
              placeholder="输入音效编码、名称、品牌或车型"
              className="min-w-0 flex-1 bg-transparent text-left text-[18px] text-white outline-none placeholder:text-[#99a1af]"
            />
            <button
              onClick={() => props.setQuery(props.query.trim())}
              className="h-14 rounded-[16px] bg-white px-8 text-[18px] font-semibold text-[#0a0d1f] shadow-[0_13px_20px_rgba(0,0,0,.1),0_5px_8px_rgba(0,0,0,.1)] transition hover:scale-[1.02] hover:bg-[#dffcf1]"
              type="button"
            >
              搜索
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {quickTags.map((tag) => (
              <button
                key={tag}
                onClick={() => props.setQuery(tag)}
                className="rounded-full border border-white/12 bg-white/[0.06] px-3 py-1.5 text-sm text-[#99a1af] backdrop-blur-xl transition hover:border-[#3dd68c]/40 hover:text-white"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            ["当前结果", props.sounds.length],
            ["总样本数", props.allCount],
            ["当前分类", currentCategory]
          ].map(([label, value]) => (
            <div key={label} className="rounded-[18px] border border-white/12 bg-white/[0.055] p-4 backdrop-blur-xl">
              <div className="text-xs text-[#6a7282]">{label}</div>
              <div className="mt-1 text-xl font-bold text-white">{value}</div>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[290px_minmax(0,1fr)]">
          <aside className="animate-fade-up h-fit rounded-[20px] border border-white/12 bg-[rgba(20,28,48,0.68)] p-5 shadow-[0_18px_80px_rgba(0,0,0,.18)] backdrop-blur-xl lg:sticky lg:top-5" style={{ animationDelay: "140ms" }}>
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[#3dd68c]" />
                <h2 className="font-bold text-white">筛选栏</h2>
              </div>
              <span className="rounded-full border border-[#3dd68c]/30 bg-[#3dd68c]/10 px-2.5 py-1 text-xs text-[#3dd68c]">{props.activeFiltersCount}</span>
            </div>

            <div className="space-y-4">
              {visibleFilterKeys.map((key) => {
                const selected = Boolean(props.filters[key]);
                return (
                  <label key={key} className="block">
                    <span className="mb-2 block text-xs text-[#99a1af]">{filterLabels[key]}</span>
                    <select
                      value={props.filters[key]}
                      onChange={(event) => props.updateFilter(key, event.target.value)}
                      className={`w-full rounded-[14px] border bg-white/[0.055] px-3 py-3 text-sm text-white outline-none backdrop-blur-xl transition focus:border-[#3dd68c]/70 focus:shadow-[0_0_26px_rgba(61,214,140,.16)] ${
                        selected ? "border-[#3dd68c]/45 text-[#dffcf1]" : "border-white/12"
                      }`}
                    >
                      <option value="">全部</option>
                      {props.filterOptions[key]?.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </label>
                );
              })}
            </div>

            <button
              onClick={props.resetFilters}
              className="mt-5 w-full rounded-[14px] border border-white/10 bg-white/[0.035] px-3 py-3 text-sm text-[#99a1af] transition hover:border-white/20 hover:text-white"
            >
              重置筛选
            </button>
          </aside>

          <div className="min-w-0">
            <div className="grid gap-4 xl:grid-cols-2">
          {props.loading && <EmptyState text="正在读取 sounds.json..." />}
          {!props.loading && props.sounds.length === 0 && <EmptyState text="没有找到匹配的音效。" />}
          {props.sounds.map((sound, index) => (
            <SoundCard
              key={sound.id}
              sound={sound}
              isPlaying={props.playingId === sound.id}
              onTogglePlayback={() => props.onTogglePlayback(sound)}
              onOpenDetail={() => props.onOpenDetail(sound)}
              index={index}
            />
          ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="col-span-full rounded-[20px] border border-dashed border-white/15 bg-white/[0.045] p-10 text-center text-[#99a1af] backdrop-blur-xl">
      {text}
    </div>
  );
}

function SoundCard({
  sound,
  isPlaying,
  onTogglePlayback,
  onOpenDetail,
  index
}: {
  sound: SoundItem;
  isPlaying: boolean;
  onTogglePlayback: () => void;
  onOpenDetail: () => void;
  index: number;
}) {
  return (
    <article
      className={`animate-fade-up relative overflow-hidden rounded-[18px] border p-5 shadow-[0_18px_70px_rgba(0,0,0,.16)] backdrop-blur-2xl transition duration-300 before:pointer-events-none before:absolute before:inset-0 before:rounded-[18px] before:bg-[linear-gradient(135deg,rgba(255,255,255,.105),rgba(255,255,255,.026)_42%,rgba(61,214,140,.055))] before:opacity-80 hover:-translate-y-1.5 ${
        isPlaying
          ? "border-[#3dd68c]/55 bg-[rgba(24,52,48,0.48)] shadow-[inset_0_1px_0_rgba(255,255,255,.12),0_0_42px_rgba(61,214,140,.18)]"
          : "border-white/14 bg-[rgba(18,28,48,0.46)] shadow-[inset_0_1px_0_rgba(255,255,255,.08),0_18px_70px_rgba(0,0,0,.16)] hover:border-white/26 hover:bg-[rgba(22,34,56,0.56)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,.12),0_20px_70px_rgba(61,214,140,.1)]"
      }`}
      style={{ animationDelay: `${Math.min(index, 10) * 45}ms` }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="font-mono text-lg font-bold text-[#3dd68c]">{sound.id}</div>
          <h3 className="mt-3 truncate text-2xl font-bold text-white">{sound.name}</h3>
          <p className="mt-2 text-sm text-[#99a1af]">
            {sound.primaryCategory} &gt; {sound.secondaryCategory} &gt; {sound.tertiaryCategory}
          </p>
        </div>
        <button
          onClick={onTogglePlayback}
          aria-label={isPlaying ? "暂停音效" : "播放音效"}
          title={isPlaying ? "暂停" : "播放"}
          className={`grid h-12 w-12 shrink-0 place-items-center rounded-full transition hover:scale-105 ${
            isPlaying ? "bg-[#3dd68c] text-[#0a0d1f] shadow-[0_0_24px_rgba(61,214,140,.32)]" : "bg-white text-[#0a0d1f] hover:bg-[#dffcf1]"
          }`}
        >
          {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
        </button>
      </div>

      {isPlaying && (
        <div className="mt-4 flex items-center gap-3 rounded-full border border-[#3dd68c]/25 bg-[#3dd68c]/10 px-3 py-2 text-xs text-[#dffcf1]">
          <span>正在播放 / Playing</span>
          <span className="flex h-4 items-end gap-0.5">
            {[8, 14, 10, 16, 9].map((height, barIndex) => (
              <span key={barIndex} className="playing-wave w-1 rounded-full bg-[#3dd68c]" style={{ height, animationDelay: `${barIndex * 90}ms` }} />
            ))}
          </span>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        {[sound.brand, sound.model, sound.spaceAttribute, sound.dynamicAttribute, sound.source].filter(Boolean).map((tag) => (
          <span key={tag} className="rounded-full border border-white/10 bg-white/[0.055] px-3 py-1.5 text-xs text-[#d1d5dc]">
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
        <div className="flex items-center gap-2 text-sm text-[#99a1af]">
          <Car className="h-4 w-4" />
          {sound.brand} {sound.model}
        </div>
        <button onClick={onOpenDetail} className="rounded-full border border-white/12 bg-white/[0.045] px-4 py-2 text-sm text-white transition hover:border-[#3dd68c]/50 hover:bg-[#3dd68c]/10">
          详情
        </button>
      </div>
    </article>
  );
}

function DetailModal({ sound, onClose }: { sound: SoundItem; onClose: () => void }) {
  const entries = Object.entries(sound).filter(([, value]) => value !== undefined && value !== "");
  const parsed = parseSoundId(sound.id);
  const structure = [
    { label: "主类", value: sound.primaryCategory },
    { label: "二级", value: sound.secondaryCategory },
    { label: "三级", value: sound.tertiaryCategory },
    { label: "空间", value: sound.spaceAttribute },
    { label: "动态", value: sound.dynamicAttribute },
    { label: "品牌", value: sound.brand },
    { label: "车型", value: sound.model },
    { label: "实例", value: sound.id.split("-").slice(-1)[0] || sound.id }
  ];

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#050816]/75 px-4 py-6 backdrop-blur-md" role="dialog" aria-modal="true">
      <section className="modal-rise max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/12 bg-[rgba(20,28,48,0.82)] p-6 shadow-[0_30px_100px_rgba(0,0,0,.38)] backdrop-blur-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="font-mono text-lg font-bold text-[#3dd68c]">{sound.id}</div>
            <h2 className="mt-2 text-3xl font-bold text-white">{sound.name}</h2>
            <p className="mt-2 text-sm text-[#99a1af]">
              {sound.primaryCategory} &gt; {sound.secondaryCategory} &gt; {sound.tertiaryCategory}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="关闭弹窗"
            title="关闭"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/12 bg-white/[0.045] text-white transition hover:border-[#3dd68c]/50 hover:bg-[#3dd68c]/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 rounded-[20px] border border-white/10 bg-white/[0.045] p-4">
          <div className="mb-3 text-sm text-[#99a1af]">音频播放器</div>
          <audio className="w-full accent-[#3dd68c]" controls src={sound.audioUrl} />
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_320px]">
          <div className="rounded-[20px] border border-white/10 bg-white/[0.04] p-4">
            <div className="mb-4 flex items-center gap-2 text-[#3dd68c]">
              <BadgeInfo className="h-4 w-4" />
              <h3 className="font-semibold text-white">完整字段</h3>
            </div>
            <dl className="grid gap-3 sm:grid-cols-2">
              {entries.map(([key, value]) => (
                <div key={key} className="rounded-[14px] border border-white/10 bg-black/10 p-3">
                  <dt className="text-xs uppercase text-[#6a7282]">{key}</dt>
                  <dd className="mt-1 break-words text-sm text-white">{String(value)}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-[20px] border border-[#3dd68c]/20 bg-[#3dd68c]/[0.06] p-4">
            <h3 className="font-semibold text-white">编码结构解析</h3>
            <div className="mt-4 space-y-3">
              {structure.map((item) => (
                <div key={item.label} className="rounded-[14px] border border-white/10 bg-black/10 p-3">
                  <div className="text-xs text-[#6a7282]">{item.label}</div>
                  <div className="mt-1 break-words text-sm font-medium text-[#dffcf1]">{item.value || "未标注"}</div>
                </div>
              ))}
              {parsed.map((item) => (
                <div key={item.label} className="rounded-[14px] border border-white/10 bg-black/10 p-3">
                  <div className="text-xs text-[#6a7282]">{item.label}</div>
                  <div className="mt-1 font-mono text-sm text-[#3dd68c]">{item.value}</div>
                  <div className="mt-1 text-xs leading-5 text-[#99a1af]">{item.note}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function parseSoundId(id: string) {
  const parts = id.split("-");
  const categoryCode = parts[0] ?? "";
  const sequence = parts.length > 1 ? parts[parts.length - 1] : "";
  const brandModel = parts.slice(1, -1).join("-");
  return [
    {
      label: "分类编码",
      value: categoryCode || "未识别",
      note: "通常承载一级、二级、三级分类层级，例如 A0101 可表示 A 类下的 01-01 子类。"
    },
    {
      label: "品牌车型编码",
      value: brandModel || "未识别",
      note: "用于关联品牌或车型平台，例如 AT-M09。"
    },
    {
      label: "样本序号",
      value: sequence || "未识别",
      note: "同一分类和车型下的音效样本编号。"
    }
  ];
}

export default App;
