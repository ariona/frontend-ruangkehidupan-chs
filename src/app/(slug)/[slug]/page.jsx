'use client'
import Weekbar from '@/components/weekbar'
import { format, isToday, isWithinInterval } from 'date-fns'
import { id } from 'date-fns/locale'
import { useEffect, useState } from 'react'
import { Calendar as CalendarIcon, RefreshCcw, ArrowLeft } from 'lucide-react'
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
import {useSession} from '@/context/session-context'
import Head from 'next/head';
import { useSearchParams, useRouter } from 'next/navigation'

export default function DetailEvent ({ params }) {
  const today = new Date()
  const router  = useRouter()
  const [selected, setSelected] = useState(new Date)
  const [datePicker, setDatePicker] = useState(false)

  const {user, token} = useSession()
  const [tasks, setTasks] = useState([])

  const [expired, setExpired] = useState(false)
  const [ranges, setRanges] = useState(null)
  const [isWithinActivePackage,setIsWithinActivePackage] = useState(false)

  //event
  const search = useSearchParams()
  const [invoice, setInvoice] = useState(null)
  // const [isBeforeEvent, setIsBeforeEvent] = useState(false)
  // const [isAfterEvent, setIsAfterEvent] = useState(false)

  useEffect(()=>{
    if (!user || !token) return
    if (!search.get('code')) return router.push('/')

    getInvoice()
  },[user, token])

  async function getInvoice() {
    try {
      const request = await fetch(process.env.NEXT_PUBLIC_ENDPOINT + `/user/ticket/${search.get('code')}`, {
        headers: {
          'Authorization': token
        }
      })
      const response = await request.json()
      setInvoice(response.data)

      // get date start & date end
      let pricing = response?.data?.event?.pricing?.variants?.find(variant => variant?.value == response?.data?.amount);


      // Temporary fix for event id 323 with changed pricing
      if (response.data.event.id == 323 && response?.data?.amount == 349000) {
        pricing = response?.data?.event?.pricing?.variants?.find(variant => variant?.value == 339000);
      }

      // TODO: Case transaction amount not included in pricing variants
      if (response.data.event.id == 137) {
        pricing = response.data.event.pricing.variants[0]
      }

      console.log(response.data)


      if (pricing && pricing.date_start) {
        setRanges({
          start: new Date(pricing.date_start),
          end: new Date(pricing.date_end)
        })
      }

      if (!pricing?.date_start) {
        setExpired(true)
        setIsWithinActivePackage(true)
      }


    } catch (err) {
      console.log(err)
    }
  }

  useEffect(() => {
    if (!ranges) return
    // setIsBeforeEvent(today < new Date(invoice.event.event_at))
    // setIsAfterEvent(today > new Date(invoice.event.event_at))

    getActivity()

  }, [ranges, selected])

  async function getActivity() {

    setIsWithinActivePackage(isWithinInterval(today, ranges))

    try {
      if (!invoice || !isWithinInterval(selected, ranges)) return setExpired(true)

      const request = await fetch(process.env.NEXT_PUBLIC_ENDPOINT + `/chs/activity/${params.slug}?date=${format(selected, 'yyyy-MM-dd')}`, {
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
          'Authorization': token
        },
        body: JSON.stringify({
          date: format(selected, 'yyyy-MM-dd'),
          activity: data
        })
      })
      const response = await request.json()
    } catch (err) {
      console.log(err)
    }


  }

  const Loader = () => <div className="flex-1 flex items-center justify-center">
    <div className="flex flex-col items-center justify-center">
      <RefreshCcw className="animate-spin text-slate-500" size={36} strokeWidth={1} />
      <div className="mt-2">Memuat data</div>
    </div>
  </div>

  if (!invoice) return <Loader/>

  return <>
     <Head>
      <title>{invoice?.event?.name} - Daftar Ceklis</title>
    </Head>
    <div className="border-b p-4 bg-white sticky top-0 z-10">
      <div className="flex items-center pb-4">
        <Link href={'/'} className="flex items-center gap-2 font-bold text-lg"><ArrowLeft /> {invoice?.event?.name}</Link>
      </div>
      <div className="flex items-center pb-4">
        <h2 className="font-bold flex-1 text-lg">
          {isToday(selected) ? 'Hari ini' : format(selected, 'EEEE, d MMM yyyy', {locale: id})}
        </h2>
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
                if (!ranges) return false
                return !isWithinInterval(date, ranges) || date > today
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
        enabledRanges={ranges}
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

    {/* <pre dangerouslySetInnerHTML={{__html: JSON.stringify(isWithinActivePackage, null, 2)}} /> */}
{/*  */}
    {/* <pre dangerouslySetInnerHTML={{__html: JSON.stringify(invoice, null, 2)}} /> */}

    {
      (expired) && <div className='fixed inset-0 z-[200] bg-white bg-opacity-75 grid place-items-center backdrop-blur-lg'>
        <div className="bg-white w-[360px] shadow-lg rounded-xl p-8 text-center">
          <h2 className="text-xl font-[500] tracking-tight mb-2">
            {
              invoice
                ? !isWithinActivePackage
                  ? "Paket anda tidak berlaku"
                  : "Terjadi kesalahan"
                : 'Tidak ada pake aktif'
            }
          </h2>
          {
            ranges
              ? !isWithinActivePackage
                ? <p>Masa aktif Paket Ceklis Anda tidak berlaku untuk saat ini, Paket anda berlaku mulai {format(ranges.start, 'EEEE, d MMMM yyyy',{locale: id})} – {format(ranges.end, 'EEEE, d MMMM yyyy',{locale: id})}</p>
                : <p>Terjadi kesalahan pada sistem, silahkan hubungi Admin</p>
              : <>
                  <p>Anda belum membeli event {invoice?.event?.name}</p>
                  <div className="mt-4">
                    <Button asChild>
                      <Link href={`https://www.ruangkehidupan.id/event/${invoice?.event?.slug}`}>Ikuti Event</Link>
                    </Button>
                  </div>
                </>
          }

          
        </div>
      </div>
    }
  </>
}