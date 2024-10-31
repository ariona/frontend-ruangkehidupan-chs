'use client'

import {BarChart2, CircleUserRound, ListChecks, Ticket } from 'lucide-react'
import Link from 'next/link';
import { usePathname } from "next/navigation";

export default function BottomNav() {
  const pathname = usePathname()

  return <div className="sticky bottom-0 bg-white py-2 px-4 flex border-t z-50 items-center">
    <Link href="/" className="mr-6">
      <img src="/logo.png" alt="Perjalanan 90 Hari" className='max-w-[140px]' />
    </Link>
    {/* <Link href="/" className={`z-[1] relative flex-1 flex flex-col items-center justify-center ${pathname == '/' ? 'text-black': 'text-slate-500'}`}>
      {
        pathname == '/' && <div className="absolute bg-yellow-500 inset-0 -inset-y-2 -skew-x-[10deg] -z-[1]"></div>
      }
      <ListChecks />
      <div className="text-[11px] mt-1 uppercase font-[500] tracking-tight">Ceklis</div>
    </Link>
    <Link href="/statistik" className={`z-[1] relative flex-1 flex flex-col items-center justify-center ${pathname.includes('statistik') ? 'text-black': 'text-slate-500'}`}>
      {
        pathname.includes('statistik') && <div className="absolute bg-yellow-500 inset-0 -inset-y-2 -skew-x-[10deg] -z-[1]"></div>
      }
      <BarChart2 />
      <div className="text-[11px] mt-1 uppercase font-[500] tracking-tight">Statistik</div>
    </Link> */}
    <Link href="/" className={`z-[1] relative flex-1 flex flex-col items-center justify-center ${pathname == '/' ? 'text-black': 'text-slate-500'}`}>
      {
        pathname == '/' && <div className="absolute bg-yellow-500 inset-0 -inset-y-2 -skew-x-[10deg] -z-[1]"></div>
      }
      <Ticket />
      <div className="text-[11px] mt-1 uppercase font-[500] tracking-tight">Event Saya</div>
    </Link>
    <Link href="/profile" className={`z-[1] relative flex-1 flex flex-col items-center justify-center ${pathname == '/profile' ? 'text-black': 'text-slate-500'}`}>
      {
        pathname == '/profile' && <div className="absolute bg-yellow-500 inset-0 -inset-y-2 -skew-x-[10deg] -z-[1]"></div>
      }
      <CircleUserRound />
      <div className="text-[11px] mt-1 uppercase font-[500] tracking-tight">Akun</div>
    </Link>
  </div>
}