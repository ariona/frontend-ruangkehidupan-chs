'use client'
import useSWRInfinite from "swr/infinite"
import { Button } from "@/components/ui/button"
import { format } from "date-fns"
import { id } from "date-fns/locale"
import { Calendar, User } from "lucide-react"
import Link from "next/link"
import { useSession } from "@/context/session-context"

export default function HomeMember () {
  const {token} = useSession()

  const getKey = (pageIndex, previousPageData) => {
    if (previousPageData && !previousPageData.pagination.links.next) return null
    if (pageIndex === 0) {
      return `${process.env.NEXT_PUBLIC_ENDPOINT}/user/ticket?enable_chs=true`
    }
    return previousPageData.pagination.links.next
    
  }
  const fetcher = async (url) => {
    const response = await fetch(url, { headers: { Authorization: token } });
    if (!response.ok) {
        throw new Error('Failed to fetch data');
    }
    const data = await response.json();
    return data.data;
  };
  const { data: events, size, setSize, isLoading } = useSWRInfinite(token ? getKey : null, fetcher)
  const isEmpty = !isLoading && events && events[0]?.data?.length == 0
  const isReachingEnd = isEmpty || (events && events[events.length - 1]?.pagination?.links?.next === null)

  return <>
    {
      isLoading
      ? [0].map((item) => <div className="bg-white dark:bg-slate-800 dark:border-slate-700 rounded-lg border items-start flex relative mb-4 gap-4 p-4" key={item}>
      <div className="w-[100px]">
        <div className="rounded-md w-full aspect-[4/5] object-cover bg-slate-200 animate-pulse"></div>
      </div>
      <div className="flex-1 relative">
        <div className="text-slate-200 font-mono text-sm bg-slate-200 animate-pulse mb-1 w-1/3">ABCDEFGHIJKLMN12345</div>
        <h2 className="mb-2 text-lg font-bold text-slate-200 bg-slate-200 animate-pulse">Perjalanan Menuju 90 hari</h2>
        <div className="flex flex-col gap-2 flex-1 w-full text-sm">
          <div className="flex gap-2 text-slate-500 items-center"><Calendar size={18} /> <span className="text-slate-200 bg-slate-200 animate-pulse">24 Agustus 2024 19:00</span></div>
          <div className="flex gap-2 text-slate-500 items-center"><User size={18} /> <strong className="font-medium text-slate-200 bg-slate-200 animate-pulse">Ruang Kehidupan</strong></div>
        </div>
      </div>
    </div>)
      : !isEmpty
        ? <>
          {
            events && events.map(page=>page?.map(item=>( <div className="bg-white dark:bg-slate-800 dark:border-slate-700 rounded-lg border items-start flex relative mb-4 gap-4 p-4" key={item.id}>
              <div className="w-[100px]">
                <img src={item.event.cover + "?w=250"} alt="" width="250" className="rounded-md w-full aspect-[4/5] object-cover" />
              </div>
              <div className="flex-1 relative">
                <div className="text-slate-500 font-mono text-sm">{item.invoice_id}</div>
                <h2 className="mb-2 text-lg font-bold">{item.event.name}</h2>
                <div className="flex flex-col gap-2 flex-1 w-full text-sm">
                  <div className="flex gap-2 text-slate-500 items-center"><Calendar size={18} /> {format(new Date(item.event.event_at), 'dd MMMM yyyy', {locale:id})}</div>
                  <div className="flex gap-2 text-slate-500 items-center"><User size={18} /> <strong className="font-medium">{item.event.event_organizer.name}</strong></div>
                </div>
              </div>
              <Link href={`/${item.event.slug}?code=${item.invoice_code}`} className="absolute inset-0"></Link>
            </div>)))
          }
          {
          //   !isReachingEnd && <div className="px-4 py-2 justify-center items-center flex">
          //   <Button asChild>
          //     <button onClick={() => setSize(size + 1)}>Muat Lebih Banyak</button>
          //   </Button>
          // </div>
          }
          
        </>
        : <div className="flex flex-col items-center justify-center h-[70vh] text-center">
          
          <h2 className="text-xl font-[500] tracking-tight mb-2">Tidak ada event</h2>
          <p>Anda belum pernah membeli event CHS. Silahkan membeli event chs terlebih dahulu</p>
          <div className="mt-4">
            <Button asChild>
              <Link href="https://www.ruangkehidupan.id/events">Ikuti Event</Link>
            </Button>
          </div>
        </div>
    }
  </>
}