'use client'
import {Suspense, useEffect, useState} from 'react'
import { Input } from "@/components/ui/input"
import { useSession, user } from "@/context/session-context"
import { ArrowLeft, ChevronRight, RefreshCw, Download } from "lucide-react"
import Link from "next/link"
import useSWRInfinite from 'swr/infinite'
import sha256 from 'crypto-js/sha256'
import { Search } from 'lucide-react'
import { highlightText } from '@/lib/utils'
import { Mail } from 'lucide-react'
import { Phone } from 'lucide-react'
import { Ban } from 'lucide-react'
import { SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useSearchParams, useRouter } from 'next/navigation'
import { format, lastDayOfMonth } from 'date-fns'
import { CalendarIcon } from 'lucide-react'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Calendar } from '@/components/ui/calendar-full'
import { Lock } from 'lucide-react'
import { DateRange } from 'react-date-range'
import 'react-date-range/dist/styles.css'
import 'react-date-range/dist/theme/default.css'
import * as XLSX from 'xlsx'

function Leaderboard ({ params }) {
  const {token, user} = useSession()
  const [query, setQuery] = useState('')
  const search = useSearchParams()
  const router = useRouter()
  const initialRange= {
    from: search.get('date_start') ?? '2022-01-01',
    to: search.get('date_end') ?? format(new Date(),'yyyy-MM-dd')
  };

  const [picker, setPicker] = useState(false)

  const [date, setDate] = useState(initialRange)
  const [filterDate, setFilterDate] = useState(initialRange)

  const [selectionRange, setSelectionRange] = useState([
    {
      startDate: new Date(initialRange.from),
      endDate: new Date(initialRange.to),
      key: 'selection'
    }
  ]);
  
  const [focusChanged, setFocusChanged] = useState([false, false]);

  const [isDownloading, setIsDownloading] = useState(false);

  const fetcher = (url) => fetch(url,{headers:{Authorization: token}}).then(data=>data.json()).then(r=>r.data)

  const getKey = (pageIndex, previousPageData) => {
    if (previousPageData && !previousPageData.pagination.links.next) return null // reached the end

    const url = `${process.env.NEXT_PUBLIC_ENDPOINT}/chs/leaderboard/${params.slug}`
    const sparams = {
    }
    if (filterDate) {
      sparams.date_start = format(filterDate.from,'yyyy-MM-dd'),
      sparams.date_end = format(filterDate.to,'yyyy-MM-dd')
    } else {
      sparams.date_start = format(initialRange.from,'yyyy-MM-dd'),
      sparams.date_end = format(initialRange.to,'yyyy-MM-dd')
    }

    // console.log(`${url}?${new URLSearchParams(params)}`)

    if (pageIndex === 0) return `${url}?${query ? `&s=${query}` : ''}&${new URLSearchParams(sparams)}`
    return `${previousPageData.pagination.links.next}${query ? `&s=${query}` : ''}&${new URLSearchParams(sparams)}`
  }
  // const { data, size, setSize, isLoading } = useSWRInfinite(token && (user && user.role == 'admin') ? getKey : null, fetcher)
  const { data, size, setSize, isLoading } = useSWRInfinite(token && (user && (user.role === 'admin' || user.role === 'eo')) ? getKey : null, fetcher)
  const isEmpty = data && data[0].data.length == 0
  const isReachingEnd = isEmpty || (data && data[data.length - 1].pagination.links.next === null)

  function onChangeDate(e) {
    setPicker(false)
    
    const startDate = format(selectionRange[0].startDate, 'yyyy-MM-dd')
    const endDate = format(selectionRange[0].endDate, 'yyyy-MM-dd')
    
    setFilterDate({
      from: selectionRange[0].startDate,
      to: selectionRange[0].endDate
    });
    
    const searchParams = new URLSearchParams(window.location.search)
    searchParams.set('date_start', startDate)
    searchParams.set('date_end', endDate)
    
    router.replace(`/${params.slug}/leaderboard?${searchParams.toString()}`)
  }

  useEffect(()=>{
    if (user && user.role != 'admin' && user.role != 'eo') {
    }

  }, [user])

  const Loader = () => <div className="flex-1 flex items-center justify-center">
    <div className="flex flex-col items-center justify-center">
      <RefreshCw className="animate-spin text-slate-500" size={36} strokeWidth={1} />
      <div className="mt-2">Memuat data</div>
    </div>
  </div>

  if (!token) return <Loader/>

  if (user && user.role != 'admin' && user.role != 'eo') return <div className="flex-1 bg-white p-8 flex flex-col items-center justify-center text-center z-10">
    <Lock size={48} strokeWidth={1} className='mb-4 text-red-500' />
    <h2 className="font-bold text-xl">Anda tidak memiliki akses</h2>
    <p className='text-slate-600'>Anda tidak memiliki akses pada halaman ini. Silahkan Login ulang sebagai Administrator</p>

    <div className="mt-4">
      <Button asChild>
        <Link href="https://ruangkehidupan.id/login?r=https://chs.ruangkehidupan.id/leaderboard">Login ulang</Link>
      </Button>
    </div>
  </div>

  // Fungsi untuk mengunduh data sebagai Excel (modifikasi)
  const downloadExcel = async () => {
    try {
      setIsDownloading(true);
      
      // Siapkan parameter yang sama dengan yang digunakan untuk tampilan
      const sparams = {};
      if (filterDate) {
        sparams.date_start = format(filterDate.from, 'yyyy-MM-dd');
        sparams.date_end = format(filterDate.to, 'yyyy-MM-dd');
      } else {
        sparams.date_start = format(initialRange.from, 'yyyy-MM-dd');
        sparams.date_end = format(initialRange.to, 'yyyy-MM-dd');
      }
      
      // Tambahkan parameter pencarian jika ada
      if (query) {
        sparams.s = query;
      }
      
      // Tambahkan parameter untuk mendapatkan semua data sekaligus
      sparams.per_page = 1000; // Minta data dalam jumlah besar per halaman
      
      // URL untuk mengambil semua data
      const url = `${process.env.NEXT_PUBLIC_ENDPOINT}/chs/leaderboard/${params.slug}?${new URLSearchParams(sparams)}`;
      
      // Fetch data dari API
      const response = await fetch(url, {
        headers: {
          Authorization: token
        }
      });
      
      // Periksa status response
      if (!response.ok) {
        throw new Error('Failed to fetch data for download');
      }
      
      // Parse response JSON
      const result = await response.json();
      
      // Ekstrak data dari response
      const allData = result.data.data || [];
      
      // Jika ada pagination dan halaman selanjutnya
      let nextPage = result.data.pagination?.links?.next;
      while (nextPage) {
        // Ambil data dari halaman berikutnya
        const nextResponse = await fetch(nextPage, {
          headers: {
            Authorization: token
          }
        });
        
        if (!nextResponse.ok) {
          break;
        }
        
        const nextResult = await nextResponse.json();
        const nextData = nextResult.data.data || [];
        
        // Gabungkan dengan data yang sudah ada
        allData.push(...nextData);
        
        // Update nextPage untuk halaman berikutnya
        nextPage = nextResult.data.pagination?.links?.next;
      }
      
      // Pastikan ada data untuk diunduh
      if (allData.length === 0) {
        alert('Tidak ada data untuk diunduh');
        setIsDownloading(false);
        return;
      }
      
      // Menyiapkan data untuk Excel
      const excelData = allData.map((item, index) => ({
        'Ranking': index + 1,
        'Nama': item.user.name || '',
        'Email': item.user.email || '',
        'Nomor HP': item.user.phone || '',
        'Nilai': item.score || 0
      }));
      
      // Membuat workbook baru
      const wb = XLSX.utils.book_new();
      
      // Membuat worksheet
      const ws = XLSX.utils.json_to_sheet(excelData);
      
      // Menambahkan worksheet ke workbook
      XLSX.utils.book_append_sheet(wb, ws, 'Leaderboard');
      
      // Mendapatkan tanggal saat ini untuk nama file
      const dateNow = format(new Date(), 'yyyy-MM-dd');
      const fileName = `leaderboard-${params.slug}-${dateNow}.xlsx`;
      
      // Mengunduh file Excel
      XLSX.writeFile(wb, fileName);
    } catch (error) {
      console.error('Error downloading Excel:', error);
      alert('Gagal mengunduh data. Silakan coba lagi.');
    } finally {
      setIsDownloading(false);
    }
  };

  return <>
    <div className="bg-white p-4 flex flex-col items-start sticky top-0 border-b z-10">
      <div className="flex items-center gap-4 mb-4">
        <Link href={'/'} className="flex items-center gap-2 font-bold text-lg"><ArrowLeft /></Link>
        <div className="flex-1">
          <h2 className="font-bold text-xl">Leaderboard</h2>
          <div className="text-slate-500 text-sm">Papan peringkat peserta Perjalanan 90 Hari</div>
        </div>
      </div>
      <div className="flex w-full  gap-4">
        <div className="relative flex-1">
          <Input onChange={(e)=>setQuery(e.target.value)} value={query} placeholder="Cari nama/email/telepon" type="search" className="pr-4 w-full"/>
          <Search className="absolute right-2 top-2" strokeWidth={1} size={18} />
        </div>
        <div className="relative">
          <Button
              variant={"outline"}
              onClick={()=>setPicker(!picker)}
              className="flex gap-2"
            >
              {
                date
                  ? date.from && date.to
                    ? ( `${format(date.from, "dd MMM yy")} s.d ${format(date.to, "dd MMM yy")}`)
                    : (`${format(date.from, "dd MMM yy")}`)
                  : <span>Pick a date</span>
              }
              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />

            </Button>
        </div>
        <div className="relative">
          <Button 
            variant={"outline"} 
            className="flex items-center gap-2"
            onClick={downloadExcel}
            disabled={isDownloading || !token}
          >
            {isDownloading ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span>Mengunduh...</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                <span>Excel</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
    {
      data && data.map((page, pageIndex)=>page.data.map((item, index)=>(
        <Link href={`/${params.slug}/statistik?user_id=${item.user.id}`} key={item.user.id}>
          <div className="flex justify-between pr-4 py-3 items-center border-b gap-4 bg-white cursor-pointer group">
            <div className="transition self-stretch w-1.5 -my-3 bg-transparent group-hover:bg-yellow-500"></div>
            <div className="w-6 text-right italic flex-shrink-0">
              #{(index+1)+(pageIndex*10)}
            </div>
            <img className="w-12 h-12 aspect-square rounded-full" src={item.user.avatar ?? `https://www.gravatar.com/avatar/${sha256(item.user.email)}?d=retro&r=6}`} alt="" />
            <div className="flex-1 min-w-0">
              <h2 className="font-[500] mb-2" dangerouslySetInnerHTML={{__html: highlightText(item.user.name, query)}}></h2>
              <div className="text-slate-600 text-sm flex flex-wrap gap-2 items-center min-w-0">
                {
                  item.user.email && <span className="flex gap-2 leading-none break-words min-w-0">
                    <Mail size={16} className="text-slate-400" />
                    <div className='flex-1 truncate' dangerouslySetInnerHTML={{__html: highlightText(item.user.email, query)}}></div>
                  </span>
                }
                {
                  item.user.phone && <span target="_blank" className="flex gap-2 leading-none break-words min-w-0">
                    <Phone size={16} className="text-slate-400" />
                    <div className='flex-1 truncate' dangerouslySetInnerHTML={{__html: highlightText(item.user.phone, query)}}></div>
                  </span>
                }
              </div>
            </div>
            {
              (item && item.score) && (
                <div className="relative w-[48px] aspect-square flex-shrink-0">
                  <div className={`text-sm font-bold absolute inset-0 grid place-items-center border-2 rounded-full ${item.score < 33 ? 'border-red-500' : item.score < 66 ? 'border-yellow-500' : 'border-green-500'}`}>
                    {item.score.toString().endsWith('.00') ? parseFloat(item.score).toFixed(0) : item.score}
                  </div>
                </div>
              )
            }
            <ChevronRight className='flex-shrink-0' />
          </div>
        </Link>
      )))
    }

    {
      isLoading && <div className="h-[72px] animate-pulse bg-slate-200 w-full"></div>
    }

    {
      !isReachingEnd && !isLoading && <div className="p-4">
        <Button variant="outline" className="w-full" onClick={() => setSize(size + 1)}>Muat lebih banyak</Button>
      </div>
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
    <Drawer open={picker} onOpenChange={setPicker}>
      <DrawerContent className="max-w-[640px] mx-auto">
        <DrawerHeader className="text-left">
          <DrawerTitle className="mb-2">
            <div className="flex justify-between">
              <div className="text-lg font-bold mb-2">Filter Tanggal</div>
            </div>
          </DrawerTitle>
        </DrawerHeader>
        
        <DateRange
          editableDateInputs={false}
          moveRangeOnFirstSelection={false}
          ranges={selectionRange}
          onChange={item => {
            setSelectionRange([item.selection]);
            setDate({
              from: item.selection.startDate,
              to: item.selection.endDate
            });
          }}
          onRangeFocusChange={setFocusChanged}
          months={2}
          direction="horizontal"
          className="w-full p-4"
        />
        
        <DrawerFooter className="pt-2 flex flex-col gap-2">
          <DrawerClose asChild>
            <Button onClick={onChangeDate} className="w-full">Filter Tanggal</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  </>
}

export default function LeaderboardPage({ params }) {
  return <Suspense>
    <Leaderboard params={params} />
  </Suspense>
}