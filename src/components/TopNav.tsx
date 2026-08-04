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
    <>
      <div className="fixed inset-x-0 top-5 z-40 px-4 sm:px-6 lg:px-8">
        <nav className="animate-nav-down mx-auto flex w-full max-w-[1200px] items-center justify-between bg-transparent py-3 pl-2 pr-4 sm:pl-2 sm:pr-5">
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
      </div>
      <div aria-hidden="true" className="h-[72px] shrink-0" />
    </>
  );
}

export default TopNav;
