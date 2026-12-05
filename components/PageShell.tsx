import Sidebar from "@/components/Sidebar";
import BottomTabBar from "@/components/BottomTabBar";

// Every route sits in this: the sidebar (desktop) or bottom tab bar (below
// 1024px), then one content column, max 1040px wide. A page can put a
// <GridHero /> first to get Today's full-strength grid band behind its top.
export default function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="graph-page relative isolate min-w-0 flex-1">
        <div className="mx-auto w-full max-w-[1040px] px-4 pb-[calc(64px+env(safe-area-inset-bottom)+32px)] pt-6 sm:px-6 lg:px-10 lg:pb-10 lg:pt-10">
          {children}
        </div>
      </main>
      <BottomTabBar />
    </div>
  );
}
