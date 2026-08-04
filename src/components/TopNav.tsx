import { AudioLines } from "lucide-react";

type TopNavProps = {
  activeView: "overview" | "library";
  onNavigate: (view: "overview" | "library") => void;
};

function TopNav({ activeView, onNavigate }: TopNavProps) {
  const items = [
    { view: "overview" as const, label: "首页", subLabel: "Home" },
    { view: "library" as const, label: "音效检索", subLabel: "Retrieval" }
  ];

  return (
    <nav className="animate-nav-down sticky top-4 z-40 mx-auto mt-2 flex w-full max-w-[1200px] items-center justify-between rounded-[18px] bg-[rgba(10,18,34,0.68)] py-3 pl-2 pr-4 shadow-[0_18px_70px_rgba(0,0,0,.18)] backdrop-blur-xl sm:pl-2 sm:pr-5">
      <button
        onClick={() => onNavigate("overview")}
        className="flex min-w-0 items-center gap-3 text-left transition hover:opacity-90"
        type="button"
      >
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] border border-[#3dd68c]/25 bg-[#3dd68c]/10">
          <AudioLines className="h-5 w-5 text-[#3dd68c]" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-base font-bold text-white sm:text-lg">SoundDB</span>
          <span className="hidden truncate text-xs text-[#99a1af] sm:block">智能座舱音效数据库</span>
        </span>
      </button>

      <div className="flex shrink-0 items-center gap-2 rounded-full bg-white/[0.035] p-1 backdrop-blur-xl">
        {items.map((item) => {
          const selected = activeView === item.view;
          return (
            <button
              key={item.view}
              onClick={() => onNavigate(item.view)}
              className={`rounded-full px-4 py-2 text-sm backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 active:scale-[0.98] sm:px-5 ${
                selected
                  ? "bg-[linear-gradient(135deg,rgba(255,255,255,.16),rgba(61,214,140,.16))] text-white shadow-[inset_0_1px_0_rgba(255,255,255,.12),0_0_26px_rgba(61,214,140,.14)]"
                  : "text-[#d1d5dc] hover:bg-white/[0.09] hover:text-white hover:shadow-[inset_0_1px_0_rgba(255,255,255,.08)]"
              }`}
              type="button"
            >
              <span className="font-medium">{item.label}</span>
              <span className="ml-2 hidden text-xs text-[#99a1af] sm:inline">{item.subLabel}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export default TopNav;
