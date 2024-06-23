'use client'
import {useState} from 'react'
import { Input } from "@/components/ui/input"
import { useSession, user } from "@/context/session-context"
import { ChevronRight } from "lucide-react"
import Link from "next/link"
import useSWRInfinite from 'swr/infinite'
import sha256 from 'crypto-js/sha256'
import { Search } from 'lucide-react'
import { highlightText } from '@/lib/utils'
import { Mail } from 'lucide-react'
import { Phone } from 'lucide-react'
import { Ban } from 'lucide-react'
import { SearchX } from 'lucide-react'

export default function Leaderboard (props) {
  const {token} = useSession()
  const [query, setQuery] = useState('')
  const fetcher = (url) => fetch(url,{headers:{Authorization: token}}).then(data=>data.json()).then(r=>r.data)

  const getKey = (pageIndex, previousPageData) => {
    if (previousPageData && !previousPageData.pagination.links.next) return null // reached the end

    return `${process.env.NEXT_PUBLIC_ENDPOINT}/chs/leaderboard?page=${pageIndex}${query ? `&s=${query}` : ''}`
  }
  const { data, size, setSize } = useSWRInfinite(token ? getKey : null, fetcher)
  const isEmpty = data && data[0].data.length == 0

  return <>
    <div className="bg-white p-4 flex flex-col items-start sticky top-0 border-b z-10">
      <div className="flex items-center gap-4 mb-4">
        <a href="https://www.ruangkehidupan.id/event/perjalanan-90-hari">
          <img src="/logo-chs.png" alt="Perjalanan 90 Hari" className='h-[72px] mx-auto' />
        </a>
        <div className="flex-1">
          <h2 className="font-bold text-xl">Leaderboard</h2>
          <div className="text-slate-500 text-sm">Papan peringkat peserta Perjalanan 90 Hari</div>
        </div>
      </div>
      <div className="relative w-full">
        <Input onChange={(e)=>setQuery(e.target.value)} value={query} placeholder="Cari nama/email/telepon" type="search" className="pr-10"/>
        <Search className="absolute right-2 top-2" strokeWidth={1} size={18} />

      </div>
    </div>
    {
      data && data.map((page, pageIndex)=>page.data.map((item, index)=>(
        <Link href={`/statistik?user_id=${item.user.id}`}>
          <div className="flex justify-between pr-4 py-3 items-center border-b gap-4 bg-white cursor-pointer group">
            <div className="transition self-stretch w-1.5 -my-3 bg-transparent group-hover:bg-yellow-500"></div>
            <div className="w-8 text-right italic">
              #{index+1}
            </div>
            <img className="w-12 h-12 aspect-square rounded-full" src={item.user.avatar ?? `https://www.gravatar.com/avatar/${sha256(item.user.email)}?d=retro&r=6}`} alt="" />
            <div className="flex-1">
              <h2 className="font-[500] mb-2" dangerouslySetInnerHTML={{__html: highlightText(item.user.name, query)}}></h2>
              <div className="text-slate-600 text-sm flex flex-wrap gap-2 items-center">
                {
                  item.user.email && <a href={`mailto:${item.user.email}`} className="flex gap-2 leading-none">
                    <Mail size={16} className="text-slate-400" />
                    <span dangerouslySetInnerHTML={{__html: highlightText(item.user.email, query)}}></span>
                  </a>
                }
                {
                  item.user.phone && <a href={`https://wa.me/${item.user.phone}`} target="_blank" className="flex gap-2 leading-none">
                    <Phone size={16} className="text-slate-400" />
                    <span dangerouslySetInnerHTML={{__html: highlightText(item.user.phone, query)}}></span>
                  </a>
                }
              </div>
            </div>
            <div className="font-bold">{item.score >= 100 ? item.score : item.score.toFixed(2)}</div>
            <ChevronRight />
          </div>
        </Link>
      )))
    }

    {
      isEmpty && <div className="flex-1 flex flex-col justify-center items-center text-center">
        <div className="max-w-[320px]">
          <SearchX className="mx-auto" strokeWidth={1} size={48} />
          <div className="mt-2">
            <h2 className="text-lg font-[500]">Data tidak ditemukan</h2>
            <p className="text-slate-500">Silahkan perbarui pencarian Anda, Anda dapat mencari nama, telepon atau alamat email peserta</p>
          </div>
        </div>
      </div>
    }
    {/* <pre dangerouslySetInnerHTML={{__html: JSON.stringify(data, null, 2)}}></pre> */}
  </>
}