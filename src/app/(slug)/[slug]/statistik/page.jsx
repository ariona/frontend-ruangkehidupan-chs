'use client'

import { ArrowLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { useEffect, useState, Suspense } from 'react'
import { addDays, eachDayOfInterval, endOfMonth, format, isWithinInterval, lastDayOfMonth, parse, startOfMonth } from 'date-fns'
import { ResponsiveLine } from '@nivo/line'
import useSWR from 'swr'
import { useSession } from '@/context/session-context'
import { id } from 'date-fns/locale'
import { useSearchParams } from 'next/navigation'
import UserSummary from '@/components/user-summary'
import { RefreshCw } from 'lucide-react'
import { Calendar } from "@/components/ui/calendar-full"
import { CalendarIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"

import { AgCharts } from "ag-charts-react";
import { Download } from 'lucide-react'
import dynamic from "next/dynamic";
import { DateRange } from 'react-date-range';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';

const PDFDownloadLink = dynamic(
  () => import("@react-pdf/renderer").then((mod) => mod. PDFDownloadLink),
  {
    ssr: false,
    loading: () => <Button variant="outline"><RefreshCw size={16} className='animate-spin' /></Button>,
  },
);
import { Page, Text, View, Document, StyleSheet, Font, Image } from '@react-pdf/renderer';

export default function StatistikPage({ params }) {
  const {token, user: sessionUser} = useSession()
  const router  = useRouter()
  const search = useSearchParams()
  const today = new Date()
  const [picker, setPicker]  = useState(false)

  const [ranges, setRanges] = useState({
        from: '2022-01-01',
        to: format(new Date(),'yyyy-MM-dd')
      })
  const [date, setDate] = useState({
        from: '2022-01-01',
        to: format(new Date(),'yyyy-MM-dd')
      })
  const [filterDate, setFilterDate] = useState({
        from: '2022-01-01',
        to: format(new Date(),'yyyy-MM-dd')
      })

  //event
  const [invoice, setInvoice] = useState(null)

  // Add selectionRange state
  const [selectionRange, setSelectionRange] = useState([
    {
      startDate: new Date(ranges?.from || '2022-01-01'),
      endDate: new Date(ranges?.to || format(new Date(),'yyyy-MM-dd')),
      key: 'selection'
    }
  ]);
  
  // Add focusChanged state
  const [focusChanged, setFocusChanged] = useState([false, false]);
  
  // Add a helper function to check if user has required role
  const hasAccess = (user) => {
    return user && (user.role === 'admin' || user.role === 'eo');
  }
  
  useEffect(()=>{
    if (!sessionUser || !token) return
    // if (!search.get('code') && !search.get('user_id')) return router.push('/')
    // Check if user has access (admin or eo role)
    if (!search.get('code') && !search.get('user_id') && !hasAccess(sessionUser)) {
      return router.push('/')
    }

    if (search.get('user_id') && !search.get('date_start')) {
      const init = {
        from: '2022-01-01',
        to: format(new Date(),'yyyy-MM-dd')
      }
      setRanges(init)
      setDate(init)
      setFilterDate(init)
    }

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
      let init = null

      if (pricing ) {
        if (pricing.date_start) {
          init = {
            from: search.get('date_start') ?? pricing.date_start,
            to: search.get('date_end') ?? pricing.date_end
          }
        } else {
          init = {
            from: '2022-01-01',
            to: format(new Date(),'yyyy-MM-dd')
          }
        }
      }

      // setRanges(init)
      // setDate(init)
      // setFilterDate(init)


    } catch (err) {
      console.log(err)
    }
  }

  const buildURL = () =>{
    const url = process.env.NEXT_PUBLIC_ENDPOINT + `/chs/statistik${params.slug ? `/${params.slug}` : ''}`
    const sparams = {
    }

    if (search.get('user_id')) {
      sparams.user_id = search.get('user_id')
    }
    if (filterDate) {
      sparams.date_start = format(filterDate.from,'yyyy-MM-dd'),
      sparams.date_end = format(filterDate.to,'yyyy-MM-dd')
    } else {
      if (ranges) {
        sparams.date_start = format(ranges.from,'yyyy-MM-dd'),
        sparams.date_end = format(ranges.to,'yyyy-MM-dd')
      }
      
    }

    return `${url}?${new URLSearchParams(sparams)}`
  }
  const fetcher = (url) => fetch(url,{headers: {Authorization: token}}).then(async data=> await data.json())
  const { data, error, isLoading } = useSWR(token ? buildURL() : null, fetcher)
  const start = startOfMonth(new Date())
  const end = endOfMonth(new Date())
  const dates = eachDayOfInterval({start,end})
  const [tasks, setTasks] = useState([])

  const [summary, setSummary] = useState({
    score: 0,
    chart: [],
    rank: 0
  })

  const [user, setUser] = useState(null)

  useEffect(()=>{
    const query = {}

    if (search.get('code')) {
      query.code = search.get('code')
    }

    if (search.get('user_id')) {
      query.user_id = search.get('user_id')
    }

    if (filterDate) {
      query.date_start = format(filterDate.from,'yyyy-MM-dd'),
      query.date_end = format(filterDate.to,'yyyy-MM-dd')
    } else {
      if (ranges) {
        query.date_start = format(ranges.from,'yyyy-MM-dd'),
        query.date_end = format(ranges.to,'yyyy-MM-dd')
      }
    }

    router.push(`/${params.slug}/statistik?${new URLSearchParams(query)}`)

  }, [filterDate, ranges])

  console.log(filterDate)

  const Report = () => (
    <Document>
      {
        (user || sessionUser) &&
        <Page style={styles.body} size='A4'>
          <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 20}}>
            <Image
              style={{width: 100}}
              src="/logo.png"
            />
            <View style={{paddingHorizontal: 20, flexGrow: 1}}>
              <Text style={{fontWeight:700, fontFamily: 'Rubik'}}>{user ? user.name : sessionUser.name}</Text>
              <Text style={{fontSize: 14, fontWeight: '100',color: '#777', fontFamily: 'Rubik', fontWeight: 500}}>{user? user.email : sessionUser.email} – {user ? user.phone : sessionUser.phone}</Text>
            </View>
          </View>

          {
            invoice && <View style={{flexGrow: 1}}>
            <Text style={{fontSize: 12, color: '#555', marginBottom: 4}}>Event</Text>
            <Text style={{fontFamily: 'Rubik', fontWeight: 500}}>{invoice.event.name}</Text>
          </View>
          }
          <View style={{flexDirection: 'row', alignItems:'center', borderTopWidth: 1, borderBottomWidth: 1, paddingVertical: 14}}>
            <View style={{flexGrow: 1}}>
              <Text style={{fontSize: 12, color: '#555', marginBottom: 4}}>Score card Periode</Text>
              <Text style={{fontFamily: 'Rubik', fontWeight: 500}}>
                {
                  filterDate.from && filterDate.to
                  ? <>{format(filterDate.from, 'EEEE, dd MMM yyyy', {locale: id})} – {format(filterDate.to, 'EEEE, dd MMM yyyy', {locale: id})}</>
                  : 'Semua periode'
                }
                
              </Text>
            </View>
            <View>
              <Text style={{
                fontFamily: 'Rubik',
                fontWeight: 500,
                color: summary.score < 33 ? '#dc2626' : summary.score < 66 ? '#f59e0b' : '#16a34a'
              }}>{summary.score}</Text>
            </View>
          </View>
          <View style={{marginTop: 24}}></View>
          {
            tasks.map(i=>{
              return <View key={i.id} style={{flexDirection: 'row', alignItems:'center', minHeight: 50, borderBottomColor: '#aaa', borderBottomWidth: 0.5}}>
                <View style={{flexGrow:1}}>
                  <Text style={{fontSize: 14, marginBottom: 2, fontFamily: 'Rubik', fontWeight: 500}}>{i.title}</Text>
                  <Text style={{fontSize: 12, color: '#888', fontFamily: 'Rubik', fontWeight:500}}>{i.info}</Text>
                </View>
                <View>
                  <Text style={{fontSize: 14,fontFamily: 'Rubik', fontWeight: 500,
                    color: i.score < 33 ? '#dc2626' : i.score < 66 ? '#f59e0b' : '#16a34a'
                  }}>
                      {i.score.endsWith('.00') ? parseFloat(i.score).toFixed(0) : i.score}
                  </Text>
                </View>
              </View>
            })
          }
        </Page>
      }
    </Document>
  )

  Font.register({
    family: 'Rubik',
    fonts: [
      { src: 'https://fonts.gstatic.com/s/rubik/v3/o1vXYO8YwDpErHEAPAxpOg.ttf', fontWeight: 300 }, // font-style: normal, font-weight: normal
      { src: 'https://fonts.gstatic.com/s/rubik/v3/D4HihERG27s-BJrQ4dvkbw.ttf', fontWeight: 500 },
    ]
  });

  const styles = StyleSheet.create({
    body: {
      paddingTop: 35,
      paddingBottom: 65,
      paddingHorizontal: 35,
    },
  });

  useEffect(()=>{
    if (!data) return
    const score = data.data.summary.score
    const chart = data.data.summary.chart
    const rank = data.data.chs_rank
    const participants = data.data.user_joined_chs
    setSummary({
      score,
      chart: chart.map(i=>({
        tanggal: format(parse(i.x, 'yyyy-MM-dd', new Date()), 'dd MMM',{locale: id}),
        score: parseFloat(i.y)
      })),
      rank,
      participants
    })

    setTasks(data.data.activity.map(i=>({
      ...i,
      history: i.history.map(j=>({
        ...j,
        date: new Date(j.doing_at)
      }))
    })))

    setUser(data.data?.user)

  },[data])

  // Update useEffect to properly set selectionRange when ranges change
  useEffect(() => {
    if (ranges) {
      setSelectionRange([
        {
          startDate: new Date(ranges.from),
          endDate: new Date(ranges.to),
          key: 'selection'
        }
      ]);
    }
  }, [ranges]);

  // Update onChangeDate function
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
    
    // Preserve existing query parameters
    if (search.get('code')) {
      searchParams.set('code', search.get('code'))
    }
    if (search.get('user_id')) {
      searchParams.set('user_id', search.get('user_id'))
    }
    
    router.replace(`/${params.slug}/statistik?${searchParams.toString()}`)
  }

  const Loader = () => <div className="flex-1 flex items-center justify-center">
    <div className="flex flex-col items-center justify-center">
      <RefreshCw className="animate-spin text-slate-500" size={36} strokeWidth={1} />
      <div className="mt-2">Memuat data</div>
    </div>
  </div>

  if (!ranges) return <Loader/>

  // Add access check if needed for specific parts of the UI
  const showAdminFeatures = hasAccess(sessionUser);

  return <>
   <div className="bg-white py-4 px-4 lg:sticky top-0 border-b z-10">
    {
      invoice && <div className="flex items-center pb-4">
      <Link href={'/'} className="flex items-center gap-2 font-bold text-lg"><ArrowLeft /> {invoice?.event?.name}</Link>
    </div>
    }
    <div className="flex items-center">
      {!invoice && <Link href={'/'} className="flex items-center gap-2 font-bold text-lg"><ArrowLeft /></Link>}
      <h2 className="font-bold text-xl pl-4 flex-1">Statistik</h2>
      <div className="relative flex gap-2">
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
        {
          (user || sessionUser) && (
            <Button asChild variant="outline">
              <PDFDownloadLink document={<Report />} fileName={`scorecard-${user ? user.name : sessionUser.name}-${filterDate && filterDate.to && filterDate.from ? `${format(filterDate.from, "dd MM yy")}–${format(filterDate.to, "dd MMM yy")}` : ''}.pdf`}>
                {({ blob, url, loading, error }) =>
                  loading ? <RefreshCw size={16} className='animate-spin' /> : <Download size={16} />
                }
              </PDFDownloadLink>
            </Button>
          )
        }

      </div>
    </div>

    </div>
    {
      (!data || isLoading)
        ? <Loader/>
        : <div className='flex-1'>
            <div className="bg-white px-4 pt-4">
              <div className='text-slate-500 text-sm'>Periode</div>
              <h2 className="font-bold text-md">
                {format(filterDate.from, 'EEEE, dd MMM yyyy', {locale: id})} – {format(filterDate.to, 'EEEE, dd MMM yyyy', {locale: id})}
              </h2>
            </div>
            {
              user && <UserSummary user={user} />
            }

            <div className="bg-white mb-4 py-4 pb-0 border-b">
              <div className="aspect-[16/9] w-full flex">
                <AgCharts options={{
                  data: summary.chart,
                  series: [{type: "line",xKey: "tanggal",yKey: "score"}],
                }} className='w-full' />
              </div>

              <div className="flex text-center mt-4 border-t">
                <div className="flex-1 p-4 border-r text-left flex flex-col justify-center  items-start">
                  <div className="font-bold text-lg">Skor</div>
                  <p className="text-slate-500 text-sm">Skor keseluruhan</p>
                </div>
                <div className="w-[80px] text-md font-bold flex items-center text-center p-4">
                  <div className="pb-[100%] grid-place-items-center relative w-full">
                    {
                      (summary && summary.score) &&
                      <div className={`text-sm absolute inset-0 flex items-center justify-center border-2 rounded-full ${summary.score < 33 ? 'border-red-500' : summary.score < 66 ? 'border-yellow-500' : 'border-green-500'}`}>
                        {summary.score.endsWith('.00') ? parseFloat(summary.score).toFixed(0) : summary.score}
                      </div>
                    }
                  </div>
                </div>
                <div className="text-right border-l px-4 flex flex-col items-end justify-center">
                <div className="text-slate-600 text-sm">Peringkat</div>
                  <div className="text-2xl font-bold italic">#{summary.rank}</div>
                  <div className="text-slate-600 text-sm">Dari {summary.participants} peserta</div>
                </div>
              </div>
            </div>

            <h2 className='text-lg font-bold mx-4 mb-4 mt-8'>Ceklis Amalan</h2>
            <div className="rounded-md shadow-sm border overflow-hidden mx-4 mb-48">
              {
                tasks.map(task=>{
                  return (
                    <div className='bg-white border-b last:border-b-0' key={task.id} >
                      <Link href={`/${params.slug}/statistik-detail?id=${task.id}${search.get('code') ? `&code=${search.get('code')}` : ''}${search.get('user_id') ? `&user_id=${search.get('user_id')}` : ''}&${new URLSearchParams({date_start:format(filterDate.from,'yyyy-MM-dd'), date_end: format(filterDate.to,'yyyy-MM-dd')})}`}>
                        <div className="flex gap-2 items-center p-4 hover:bg-slate-50">
                          <div className="flex-1">
                            <h2 className="font-bold">{task.title}</h2>
                            <div className="text-sm text-slate-500">{task.info}</div>
                          </div>

                          <div className="relative w-[48px] aspect-square">
                            <div className={`text-sm font-bold absolute inset-0 flex items-center justify-center border-2 rounded-full ${task.score < 33 ? 'border-red-500' : task.score < 66 ? 'border-yellow-500' : 'border-green-500'}`}>
                              {task.score.endsWith('.00') ? parseFloat(task.score).toFixed(0) : task.score}
                            </div>
                          </div>
                          <ChevronRight strokeWidth={1.5} className='text-slate-500' />
                        </div>
                      </Link>
                    </div>
                  )
                })
              }
            </div>
          </div>
    }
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