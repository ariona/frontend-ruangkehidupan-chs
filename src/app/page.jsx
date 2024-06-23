'use client'
import Image from "next/image";
import { useEffect, useRef } from "react";
import Cookies from 'js-cookie'
import { useRouter } from "next/navigation";

export default function Home() {
  const initialized = useRef(false)
  const router = useRouter()

  useEffect(()=>{
    if (!initialized.current) {
      initialized.current = true
      const key = 'chs'
      const token = Cookies.get(`${key}.token`)

      // if (!token) return router.replace('/login')

      // if (!token && !session) router.replace('https://www.ruangkehidupan.id/login')
    }
  },[])
  return (
    <main className="flex min-h-screen flex-col items-center justify-between">
      <img className="w-full" src="https://afw.imgix.net/ruangkehidupan/content/gUcRi00FxN0usqOBxUfaT7XssOLc4oHLmNmlmokQ.jpg?ar=16:9&w=720&auto=format,compress" alt="" />
      <img className="w-full" src="https://afw.imgix.net/ruangkehidupan/content/egNFcqaG4mE0z6OX8wJDlJK9KiwBssOSZutQPvzq.jpg?ar=16:9&w=720&auto=format,compress" alt="" />
      <img className="w-full" src="https://afw.imgix.net/ruangkehidupan/content/VEfhZFqMt6KgHwJIy3WfPQ3nEQamuJXtBbSc0Di5.jpg?ar=16:9&w=720&auto=format,compress" alt="" />
      <img className="w-full" src="https://afw.imgix.net/ruangkehidupan/content/oVVWo6CpZFiHdDQeKTpEbCJGnM52re8soaspCzsc.jpg?ar=16:9&w=720&auto=format,compress" alt="" />
    </main>
  );
}
