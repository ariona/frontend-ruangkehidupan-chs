import BottomNav from "@/components/bottom-nav";

export default function Layout({ children }) {
  return <>
    <div className="flex-1 flex flex-col">
      {children}
    </div>
    <BottomNav />
  </>
}