'use client'
import Weekbar from '@/components/weekbar'
import { format, isToday, subDays, isWithinInterval, addDays, parse } from 'date-fns'
import { id } from 'date-fns/locale'
import { useEffect, useRef, useState } from 'react'
import { Calendar as CalendarIcon, BarChart2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Calendar } from "@/components/ui/calendar-full"
import Task from '@/components/task'
import Link from 'next/link'
import Cookies from 'js-cookie'
import { useRouter } from 'next/navigation'
import {useSession} from '@/context/session-context'
import { RefreshCw } from 'lucide-react'

import { Metadata } from 'next'

const metadata = {
  title: 'Daftar Ceklis – Ruangkehidupan.id',
}

export default function CHS () {
  const today = new Date()
  const router = useRouter()
  const [selected, setSelected] = useState(new Date)
  const [datePicker, setDatePicker] = useState(false)

  const {user, token, invoices, isMember, initialized, activePackage, eventDate} = useSession()
  const [tasks, setTasks] = useState([])

  const [expired, setExpired] = useState(false)
  const isBeforeEvent = today < eventDate.start
  const isAfterEvent = today > eventDate.end
  const [isWithinActivePackage,setIsWithinActivePackage] = useState(false)

  // Redirect to login if not logged in
  useEffect(()=>{
    if (!user || !token || !activePackage) return

    getActivity()
  },[user, selected, activePackage, token])

  async function getActivity() {
    if (!activePackage) return setExpired(true)

    setIsWithinActivePackage(isWithinInterval(today, activePackage.ranges))

    try {
      if (!activePackage || !isWithinInterval(selected, activePackage.ranges)) return setExpired(true)

      const request = await fetch(process.env.NEXT_PUBLIC_ENDPOINT + `/chs/activity?date=${format(selected, 'yyyy-MM-dd')}`, {
        headers: {
          'Authorization': token
        }
      })
      const response = await request.json()

      setTasks(response.data)
    } catch (err) {
      console.log(err)
    }
  }

  async function onUpdate(data) {
    const idx = tasks.findIndex(i=>i.id == data.id)
    if (idx < 0) return

    const updatedTasks = [
      ...tasks.slice(0, idx),
      data,
      ...tasks.slice(idx+1)
    ]
    setTasks(updatedTasks)

    try {
      const request = await fetch(process.env.NEXT_PUBLIC_ENDPOINT + `/chs/check`, {
        method: 'post',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': Cookies.get('token')
        },
        body: JSON.stringify({
          date: format(selected, 'yyyy-MM-dd'),
          activity: data//updatedTasks
        })
      })
      const response = await request.json()

      // console.log(response)
    } catch (err) {
      console.log(err)
    }


  }

  const Loader = () => <div className="flex-1 flex items-center justify-center">
    <div className="flex flex-col items-center justify-center">
      <RefreshCw className="animate-spin text-slate-500" size={36} strokeWidth={1} />
      <div className="mt-2">Memuat data</div>
    </div>
  </div>

  if (!initialized) return <Loader/>

  return <>
    {/* <header className="p-4 pb-0 bg-white">
      <img src="/logo-chs.png" alt="Perjalanan 90 Hari" className='h-[72px] mx-auto' />
    </header> */}
    <div className="border-b p-4 bg-white sticky top-0 z-10">
      <div className="flex items-center pb-4">

        <h2 className="font-bold flex-1 text-lg">
          {isToday(selected) ? 'Hari ini' : format(selected, 'EEEE, d MMM yyyy', {locale: id})}
        </h2>
        {/* <Link href="/statistik">
          <Button variant="ghost"><BarChart2 strokeWidth={1.5} className='text-slate-400' /></Button>
        </Link> */}
        <Drawer open={datePicker} onOpenChange={setDatePicker}>
          <DrawerTrigger asChild>
            <Button variant="ghost"><CalendarIcon strokeWidth={1.5} className='text-slate-400' /></Button>
          </DrawerTrigger>
          <DrawerContent className="max-w-[640px] mx-auto">
            <Calendar
              mode="single"
              selected={selected}
              onSelect={(val)=>{
                if (val) {
                  setSelected(val)
                  setDatePicker(false)
                } else {
                  setSelected(today)
                  setDatePicker(false)
                }
              }}
              className="w-full"
              locale={id}
              captionLayout="dropdown"
              disabled={date=>{
                if (!activePackage) return false
                return !isWithinInterval(date, activePackage.ranges) || date > today
              }}
            />
            <DrawerFooter className="pt-2 flex flex-row gap-2">
              <DrawerClose asChild>
                <Button className="flex-1" variant="outline">Batal</Button>
              </DrawerClose>
              <DrawerClose asChild>
                <Button className="flex-1" onClick={()=>setSelected(today)} variant="outline">Hari ini</Button>
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>
      <Weekbar
        selected={selected}
        onSelected={(val)=>setSelected(val)}

        enabledRanges={activePackage?.ranges}
      />
    </div>

    <div className="py-2 px-4 flex gap-2 items-center border-b">
      <Progress value={(tasks.filter(i=>i.value==true).length / tasks.length)*100} />
      <div className='text-sm whitespace-nowrap'>{tasks.filter(i=>i.value==true).length}/{tasks.length}</div>
    </div>
    <div className="flex-1 pb-12">
      {
        tasks.map(i=><Task key={i.id} task={i} onUpdate={onUpdate}/>)
      }
    </div>

    {
      (expired) && <div className='fixed inset-0 z-20 bg-white bg-opacity-75 grid place-items-center backdrop-blur-lg'>
        <div className="bg-white w-[360px] shadow-lg rounded-xl p-8 text-center">
          <h2 className="text-xl font-[500] tracking-tight mb-2">
            {/* { isBeforeEvent && "Event belum dimulai" }
            { isAfterEvent && "Event telah berakhir" }
            { !isWithinActivePackage && "Paket anda telah selesai"} */}
            {/* <pre dangerouslySetInnerHTML={{__html: JSON.stringify(activePackage)}}></pre> */}
            {
              activePackage
                ? isBeforeEvent
                  ? "Event belum dimulai"
                  : isAfterEvent
                    ? "Event telah berakhir"
                    : !isWithinActivePackage
                      ? "Paket anda telah selesai"
                      : "Terjadi kesalahan"
                : 'Tidak ada pake aktif'
            }
          </h2>
          {
            activePackage
              ? isBeforeEvent
                ? <p>Event <em>Insya Allah</em> akan dimulai pada tanggal {format(eventDate.start, 'EEEE, dd MMMM yyyy', {locale: id}).replace('Minggu', 'Ahad')}</p>
                : isAfterEvent
                  ? <p>Alhamdulillah Event Perjalanan 90 Hari Jadi Lebih Baik telah usai. Nantikan event lainnya di RuangKehidupan.id</p>
                  : !isWithinActivePackage
                    ? <p>Masa aktif Paket Ceklis Anda tidak berlaku untuk saat ini, Paket anda berlaku mulai {format(activePackage.ranges.start, 'EEEE, d MMMM yyyy',{locale: id})} – {format(activePackage.ranges.end, 'EEEE, d MMMM yyyy',{locale: id})}</p>
                    : <p>Terjadi kesalahan pada sistem, silahkan hubungi Admin</p>
              : <>
                  <p>Anda belum membeli event perjalanan 90 hari menjadi baik</p>
                  <div className="mt-4">
                    <Button asChild>
                      <Link href="https://www.ruangkehidupan.id/event/perjalanan-90-hari">Ikuti Event</Link>
                    </Button>
                  </div>
                </>
          }
          {/* {isBeforeEvent && <p>Event <em>Insya Allah</em> akan dimulai pada tanggal {format(eventDate.start, 'EEEE, dd MMMM yyyy', {locale: id}).replace('Minggu', 'Ahad')}</p> }
          {isAfterEvent && <p>Alhamdulillah Event Perjalanan 90 Hari Jadi Lebih Baik telah usai. Nantikan event lainnya di RuangKehidupan.id</p>}
          {
            !isWithinActivePackage && <>
              <p>Masa aktif Paket Ceklis Anda tidak berlaku untuk saat ini, Paket adna berlaku mulai {format(activePackage.ranges.start, 'EEEE, d MMMM yyyy',{locale: id})} – {format(activePackage.ranges.end, 'EEEE, d MMMM yyyy',{locale: id})}</p>
            </>
          } */}
        </div>
      </div>
    }
  </>
}