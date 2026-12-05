"use client";
import SideNav from "./SideNav";
import TopBar from "./TopBar";
import RightRail from "./RightRail";
import { BottomNav, MobileHeader } from "./MobileBars";
import { ComposerProvider } from "./ComposerContext";

/** Desktop: floating sidebar card + top bar + feed + discovery rail. Mobile: header + feed + floating tab bar. */
export default function AppShell({ children }) {
  return (
    <ComposerProvider>
      <div className="mx-auto flex min-h-screen w-full max-w-[1480px] gap-5 md:p-5">
        <SideNav />
        <div className="min-w-0 flex-1">
          <TopBar />
          <MobileHeader />
          <div className="flex items-start justify-center gap-5 px-4 pb-32 pt-3 md:px-0 md:pb-6 md:pt-5">
            <main className="w-full min-w-0 max-w-[700px]">{children}</main>
            <RightRail />
          </div>
        </div>
      </div>
      <BottomNav />
    </ComposerProvider>
  );
}
