'use client'

import Link from "next/link"
import {ArrowLeft} from 'lucide-react'
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import { Calendar } from "@/components/ui/calendar-full"
import { summary } from 'date-streaks';
import { ResponsivePie } from '@nivo/pie'
import { useSession } from "@/context/session-context"
import useSWR from "swr"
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
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { format, isWithinInterval } from "date-fns"
import UserSummary from "@/components/user-summary"
import { RefreshCw } from "lucide-react"
import { CalendarIcon } from "lucide-react"
import { DateRange } from 'react-date-range';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';

function StatistikTask({ params }){
  const {token, user: sessionUser} = useSession()
  const router = useRouter()
  const search = useSearchParams()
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

  const today = new Date()
  const taskId = search.get('id')

  //event
  const [invoice, setInvoice] = useState(null)

  useEffect(()=>{
    if (!sessionUser || !token) return
    if (!search.get('code')) return router.push('/')

    if (search.get('code')) {
      getInvoice()
    }

  },[sessionUser, token])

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
      const pricing = response?.data?.event?.pricing?.variants?.find(variant => variant?.value === response?.data?.amount);
      if (pricing) {
        setRanges({
          start: pricing.date_start,
          end: pricing.date_end
        })
      }


    } catch (err) {
      console.log(err)
    }
  }

  const buildURL = () =>{
    const url = `${process.env.NEXT_PUBLIC_ENDPOINT}/chs/statistik/activity/${taskId}`
    const params = {
    }

    if (search.get('user_id')) {
      params.user_id = search.get('user_id')
    }
    if (filterDate) {
      params.date_start = format(filterDate.from,'yyyy-MM-dd'),
      params.date_end = format(filterDate.to,'yyyy-MM-dd')
    } else {
      params.date_start = format(initialRange.from,'yyyy-MM-dd'),
      params.date_end = format(initialRange.to,'yyyy-MM-dd')
    }

    return `${url}?${new URLSearchParams(params)}`
  }
  const fetcher = (url) => fetch(url, {headers: {Authorization: token}}).then(async data=> await data.json())
  const { data, isLoading } = useSWR(token ? buildURL() : null, fetcher)
  const [user, setUser] = useState(null)
  const [task, setTask] = useState({
    "data": { // Ini data activitynya
      "id": 0,
      "title": "",
      "info": "",
    },
    "history": []
  })
  const [open, setOpen] = useState(false)
  const [selectedDate,  setSelectedDate] = useState(null)
  const [forbidden, setForbidden] = useState(false)

  useEffect(()=>{
    if (!data) return

    setTask({
      ...data.data,
      history: data.data.history.map(i=>({
        ...i,
        date: new Date(i.doing_at)
      }))
    })

    setUser(data.data.user)
  }, [data])


  const completedDays = task.history.filter(i=>i.value == true).map(i=>new Date(i.doing_at));
  const forbiddenDays = task.history.filter(i=>i.forbidden).map(i=>new Date(i.doing_at));
  const notCompletedDays = task.history.filter(i=>!i.forbidden && i.value == false).map(i=>new Date(i.doing_at));
  const emptyDays = fillEmptyDates(completedDays, forbiddenDays)


  function fillEmptyDates(completedDays, forbiddenDays) {
    const filledDays = [...completedDays.map(i=>i.getDate()), ...forbiddenDays.map(i=>i.getDate()), ...notCompletedDays.map(i=>i.getDate())]
    const todayDate = new Date().getDate()

    const emptyDates = []

    for(let date=7; date < todayDate; date++) {
      if (filledDays.indexOf(date) == -1) {
        emptyDates.push(new Date(new Date().setDate(date)))
        // console.log('empty date', date)
      }
    }

    // console.log(emptyDates)

    return emptyDates
  }

  function getSummary(){
    const dates = completedDays.map(i=>new Date(format(i, 'yyyy-MM-dd')))
    const sum = summary({ dates })

    return <div className="px-4 py-8 text-center bg-white mb-4">
      <h2 className="font-bold text-center">🏆 Amal Streak</h2>
      <p className="text-sm text-slate-500 mb-4">Jumlah hari pengerjaan tanpa putus</p>
      <div className="flex">
        <div className="flex-1">
          <div className="text-sm text-slate-500">Saat ini</div>
          <div className="text-lg font-bold">{sum.currentStreak} Hari</div>
        </div>
        <div className="flex-1">
          <div className="text-sm text-slate-500">Terlama</div>
          <div className="text-lg font-bold">{sum.longestStreak} Hari</div>
        </div>
      </div>

      {/* <pre className="text-left border rounded-md overflow-auto bg-slate-100" dangerouslySetInnerHTML={{__html: JSON.stringify(dates,null, 2)}}></pre> */}
    </div>
  }

  function getChart() {
    const data = []

    if (completedDays.length) {data.push({
      id: 'Mengerjakan',
      label: 'Mengerjakan',
      value: completedDays.length,
      color: '#4ade80'
    })}
    if (forbiddenDays.length) {data.push({
      id: 'Berhalangan',
      label: 'Berhalangan',
      value: forbiddenDays.length,
      color: '#f472b6'
    })}
    if (notCompletedDays.length) {data.push({
      id: 'Tidak mengerjakan',
      label: 'Tidak mengerjakan',
      value: notCompletedDays.length,
      color: '#dc2626'
    })}
    if (emptyDays.length) {data.push({
      id: 'Terlewat',
      label: 'Terlewat',
      value: emptyDays.length,
      color: '#facc15'
    })}
    
    return <div className="p-4 text-center bg-white mb-4">
      <h2 className="font-bold text-center">📊 Ringkasan</h2>
      <p className="text-sm text-slate-500 mb-4">Ringkasan CHS Anda Bulan ini</p>
      <div className="aspect-[4/3.2]">
        <ResponsivePie
          data={data}
          margin={{ top: 40, right: 80, bottom: 80, left: 80 }}
          colors={{datum:'data.color'}}
          innerRadius={0.5}
          isInteractive={false}
          padAngle={2}
          startAngle={360}
          endAngle={0}
          cornerRadius={0}
          activeOuterRadiusOffset={8}
          borderWidth={1}
          borderColor={{
              from: 'color',
              modifiers: [
                  [
                      'darker',
                      0.2
                  ]
              ]
          }}
          arcLinkLabelsSkipAngle={10}
          arcLinkLabelsTextColor="#333333"
          arcLinkLabelsThickness={1}
          arcLinkLabelsOffset={0}
          arcLinkLabelsDiagonalLength={5}
          arcLinkLabelsStraightLength={5}
          arcLinkLabelsColor={{ from: 'color' }}
          arcLabelsSkipAngle={10}
          arcLabelsTextColor={'black'}
        />
      </div>
    </div>
  }

  function openTaskDialog(date) {
    if (!ranges) return
    setForbidden(false)
    setOpen(true)
    setSelectedDate(date)
  }


  async function updateTask(value) {

    const idx = task.history.findIndex(i=>{
      return format(i.date, 'yyyy-MM-dd') == format(selectedDate, 'yyyy-MM-dd')
    })

    const data = {
      "date": format(selectedDate, 'yyyy-MM-dd'),
      "activity": {
        id: task.data.id,
        forbidden,
        note: '',
        value,
      }
    }

    // console.log(data)

    try {
      const request = await fetch(process.env.NEXT_PUBLIC_ENDPOINT + `/chs/check`, {
        method: 'post',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token
        },
        body: JSON.stringify(data)
      })
      const response = await request.json()

      const updatedData = {
        date: selectedDate,
        doing_at: selectedDate.toString(),
        forbidden: data.activity.forbidden,
        note: data.activity.note,
        value: data.activity.value,
        id: data.activity.id
      }
      // Update history
      if (idx < 0) {
        setTask({
          ...task,
          history: [
            ...task.history,
            updatedData
          ]
        })
      } else {
        setTask({
          ...task,
          history: [
            ...task.history.slice(0, idx),
            updatedData,
            ...task.history.slice(idx+1),
          ]
        })
      }

      // console.log(response)
    } catch (err) {
      console.log(err)
    }
  }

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
    
    // Keep all existing query parameters
    for (const [key, value] of search.entries()) {
      if (key !== 'date_start' && key !== 'date_end') {
        searchParams.set(key, value);
      }
    }
    
    router.replace(`/${params.slug}/statistik-detail?${searchParams.toString()}`)
  }

  useEffect(()=>{
    const query = Object.fromEntries(new URLSearchParams(search.toString()))

    if (filterDate) {
      query.date_start = format(filterDate.from,'yyyy-MM-dd'),
      query.date_end = format(filterDate.to,'yyyy-MM-dd')
    } else {
      query.date_start = format(initialRange.from,'yyyy-MM-dd'),
      query.date_end = format(initialRange.to,'yyyy-MM-dd')
    }
    router.push(`/${params.slug}/statistik-detail?${new URLSearchParams(query)}`)
    // setFilterDate(date)

  }, [filterDate])


  const Loader = () => <div className="flex-1 flex items-center justify-center">
    <div className="flex flex-col items-center justify-center">
      <RefreshCw className="animate-spin text-slate-500" size={36} strokeWidth={1} />
      <div className="mt-2">Memuat data</div>
    </div>
  </div>

  if (isLoading || !data) return <Loader/>

  return <>
    <div className="bg-white py-3 pr-4 flex items-center sticky top-0 border-b gap-4 z-10">
      <Link href={`/${params.slug}/statistik${search.get('code') ? `?code=${search.get('code')}` : ''}${search.get('user_id')? `${search.get('code') ? '&' : '?'}user_id=${search.get('user_id')}` : ''}`}>
        <Button variant="ghost"><ArrowLeft /></Button>
      </Link>
      <h2 className="font-bold text-lg flex-1">Detail</h2>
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
    </div>

    {
      isLoading || !data
        ? <Loader />
        : <>
            {
              user && <UserSummary user={user} />
            }

            {/* <pre dangerouslySetInnerHTML={{__html: JSON.stringify(data, null, 2)}}></pre> */}

            <div className="p-4 text-center bg-white">
              <h2 className="font-bold text-xl">{task.data.title}</h2>
              <div className="text-sm text-slate-500">{task.data.info}</div>
            </div>
            <div className="p-4 pt-0 text-center bg-white mb-4">
              <Calendar
                modifiers={{
                  completed: completedDays,
                  forbidden: forbiddenDays,
                  notCompleted: notCompletedDays,
                  empty: emptyDays,
                }}
                modifiersClassNames={{
                  completed: "relative z-[1] before:content-[''] before:absolute before:w-10 before:h-10 before:z-[-1] before:!rounded-full before:bg-green-100 before:border-2 before:border-green-400 before:rounded-none hover:bg-transparent !font-bold",
                  forbidden: "relative z-[1] before:content-[''] before:absolute before:w-10 before:h-10 before:z-[-1] before:!rounded-full before:bg-pink-100 before:border-2 before:border-pink-400 before:rounded-none hover:bg-transparent !font-bold",
                  notCompleted: "relative z-[1] before:content-[''] before:absolute before:w-10 before:h-10 before:z-[-1] before:!rounded-full before:bg-red-200 before:border-2 before:border-red-600 before:rounded-none hover:bg-transparent !font-bold",
                  empty: "relative z-[1] before:content-[''] before:absolute before:w-10 before:h-10 before:z-[-1] before:!rounded-full before:bg-yellow-100 before:border-2 before:border-yellow-400 before:rounded-none hover:bg-transparent !font-bold"
                }}
                mode="single"
                onSelect={(date)=>openTaskDialog(date)}
                defaultMonth={initialRange.from}
                disableNavigation
                disabled={date=>{
                  if (!ranges) return false
                  if (date < ranges.start) return true
                  return !isWithinInterval(date, ranges) || date > today
                }}
              />

              <div className="flex flex-wrap gap-4 px-4 justify-center">
                <div className="flex gap-2 items-center text-sm">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span>Mengerjakan</span>
                </div>
                <div className="flex gap-2 items-center text-sm">
                  <div className="w-2 h-2 bg-red-600 rounded-full"></div>
                  <span>Tidak Mengerjakan</span>
                </div>
                <div className="flex gap-2 items-center text-sm">
                  <div className="w-2 h-2 bg-pink-400 rounded-full"></div>
                  <span>Berhalangan</span>
                </div>
                <div className="flex gap-2 items-center text-sm">
                  <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                  <span>Terlewat</span>
                </div>
              </div>
            </div>
            {
              getSummary()
            }
            {
              getChart()
            }
          </>
    }


    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerContent className="max-w-[640px] mx-auto">
        <DrawerHeader className="text-left">
          <DrawerTitle className="mb-2">
            <div className="text-sm font-normal text-slate-500 mb-2">Apakah kakak sudah mengerjakan</div>
            {task.data.title}?
          </DrawerTitle>
          {/* <DrawerDescription className="mb-8">
            {task.info}
          </DrawerDescription> */}
        </DrawerHeader>
        {
          // Automatically add haid check for task with these keyword
          ['sholat','shalat','salat','solat','quran','mulk','kahfi','one day one','qur\'an'].some(i=>(task.data.title+' '+task.data?.info ?? '').toLowerCase().includes(i)) && (
            <Label className="flex items-center gap-2 px-4 mb-4">
              <Switch checked={forbidden} onCheckedChange={val=>setForbidden(val)} />

              Sedang berhalangan (Haid)
            </Label>
          )
        }
        <DrawerFooter className="pt-2 flex flex-col gap-2">
          <DrawerClose asChild>
            <Button disabled={forbidden} onClick={()=>updateTask(true)} className="flex-1 text-teal-700 border-teal-700" variant="outline"><span className="text-xl mr-2">🥰</span> Alhamdulillah Sudah</Button>
          </DrawerClose>
          <DrawerClose asChild>
            <Button onClick={() => updateTask(false)} className="flex-1 text-red-700 border-red-700" variant="outline"><span className="text-xl mr-2">😢</span> Tidak Mengerjakan</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>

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

export default function StatistikDetail({ params }){
  return <Suspense>
    <StatistikTask params={params} />
  </Suspense>
}