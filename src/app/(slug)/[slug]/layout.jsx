'use client'

import {BarChart2, ListChecks } from 'lucide-react'
import Link from 'next/link';
import { usePathname, useSearchParams } from "next/navigation";
import { SessionProvider, useSession } from "@/context/session-context"

export default function Page({ children, params }) {
  const pathname = usePathname()
  const search = useSearchParams()

  return <>
    <SessionProvider>
      <div className="flex-1 flex flex-col">
        {children}
      </div>
      {
        search.get('code') && <div className="sticky bottom-0 bg-white py-2 px-4 flex border-t z-50">
        <Link href={`/${params.slug}?code=${search.get('code')}`} className={`z-[1] relative flex-1 flex flex-col items-center justify-center ${pathname == `/${params.slug}` ? 'text-black': 'text-slate-500'}`}>
          {
            pathname == `/${params.slug}` && <div className="absolute bg-yellow-500 inset-0 -inset-y-2 -skew-x-[10deg] -z-[1]"></div>
          }
          <ListChecks /> 
          <div className="text-[11px] mt-1 uppercase font-[500] tracking-tight">Ceklis</div>
        </Link>
        <Link href={`/${params.slug}/statistik?code=${search.get('code')}`} className={`z-[1] relative flex-1 flex flex-col items-center justify-center ${pathname.includes('statistik') ? 'text-black': 'text-slate-500'}`}>
          {
            pathname.includes('statistik') && <div className="absolute bg-yellow-500 inset-0 -inset-y-2 -skew-x-[10deg] -z-[1]"></div>
          }
          <BarChart2 />
          <div className="text-[11px] mt-1 uppercase font-[500] tracking-tight">Statistik</div>
        </Link>
      </div>
      }
    </SessionProvider>
  </>
}