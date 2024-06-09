'use client'
import Weekbar from '@/components/weekbar'
import { format, isToday, subDays, isWithinInterval, addDays } from 'date-fns'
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

export default function CHS () {
  const today = new Date()
  const router = useRouter()
  const [initialized, setInitialized] = useState(false)
  const [selected, setSelected] = useState(new Date)
  const [datePicker, setDatePicker] = useState(false)

  // Redirect to login if not logged in
  useEffect(()=>{
    const token = Cookies.get(`token`)
    if (!token) return router.replace('/login')
    setInitialized(true)
    getActivity()
  },[])

  useEffect(()=>{
    getActivity()
  }, [selected])

  const [tasks, setTasks] = useState([])

  const [enabledRanges, setEnabledRanges] = useState({
    start: subDays(new Date('2024-06-04'), 1),
    end: addDays(new Date('2024-06-10'), 1),
  })

  async function getActivity() {
    try {
      if (!isWithinInterval(today, enabledRanges)) return console.log('expired')

      const request = await fetch(process.env.NEXT_PUBLIC_ENDPOINT + `/activity?date=${format(selected, 'yyyy-MM-dd')}`, {
        method: 'get',
        headers: {
          'Authorization': Cookies.get(`token`)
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
      const request = await fetch(process.env.NEXT_PUBLIC_ENDPOINT + `/check`, {
        method: 'post',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': Cookies.get('token')
        },
        body: JSON.stringify({
          date: format(today, 'yyyy-MM-dd'),
          activity: updatedTasks
        })
      })
      const response = await request.json()

      console.log(response)
    } catch (err) {
      console.log(err)
    }


  }

  return <>
    {/* <header className="p-4 pb-0 bg-white">
      <img src="/logo-chs.png" alt="Perjalanan 90 Hari" className='h-[72px] mx-auto' />
    </header> */}
    <div className="border-b p-4 bg-white sticky top-0 z-10">
      <div className="flex items-center pb-4">

        <h2 className="font-bold flex-1 text-lg">
          {isToday(selected) ? 'Hari ini' : format(selected, 'EEEE, d MMM yyyy', {locale: id})}
        </h2>
        <Link href="/statistik">
          <Button variant="ghost"><BarChart2 strokeWidth={1.5} className='text-slate-400' /></Button>
        </Link>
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
                return !isWithinInterval(date, enabledRanges) || date>today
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

        enabledRanges={enabledRanges}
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
  </>
}