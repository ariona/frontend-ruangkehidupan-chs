import BottomNav from "@/components/bottom-nav";
import { SessionProvider } from "@/context/session-context";

export default function Layout({ children }) {
  return <>
    <SessionProvider>
      <div className="flex-1 flex flex-col">
        {children}
      </div>
    </SessionProvider>
    <BottomNav />
  </>
}