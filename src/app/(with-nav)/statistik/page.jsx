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
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"

import { AgCharts } from "ag-charts-react";
import { Download } from 'lucide-react'
import dynamic from "next/dynamic";

const PDFDownloadLink = dynamic(
  () => import("@react-pdf/renderer").then((mod) => mod. PDFDownloadLink),
  {
    ssr: false,
    loading: () => <Button variant="outline"><RefreshCw size={16} className='animate-spin' /></Button>,
  },
);
import { Page, Text, View, Document, StyleSheet, Font, Image } from '@react-pdf/renderer';


function Statistik() {
  const {token, user: sessionUser, activePackage, participants, eventDate} = useSession()
  const router  = useRouter()
  const search = useSearchParams()
  const today = new Date()
  const initialRange= {
    from: search.get('date_start') ?? eventDate.start,
    to: search.get('date_end') ?? eventDate.end
  };

  const [picker, setPicker]  = useState(false)

  const [date, setDate] = useState(initialRange)
  const [filterDate, setFilterDate] = useState(initialRange)
  const buildURL = () =>{
    const url = process.env.NEXT_PUBLIC_ENDPOINT + '/chs/statistik'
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

    // console.log(`${url}?${new URLSearchParams(params)}`)

    return `${url}?${new URLSearchParams(params)}`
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

  const Report = () => (
    <Document>
      {
        (user || sessionUser) &&
        <Page style={styles.body} size='A4'>
          <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 20}}>
            <Image
              style={{width: 100}}
              src="/logo-chs.png"
            />
            <View style={{paddingHorizontal: 20, flexGrow: 1}}>
              <Text style={{fontWeight:700, fontFamily: 'Rubik'}}>{user ? user.name : sessionUser.name}</Text>
              <Text style={{fontSize: 14, fontWeight: '100',color: '#777', fontFamily: 'Rubik', fontWeight: 500}}>{user? user.email : sessionUser.email} – {user ? user.phone : sessionUser.phone}</Text>
            </View>
          </View>
          <View style={{flexDirection: 'row', alignItems:'center', borderTopWidth: 1, borderBottomWidth: 1, paddingVertical: 14}}>
            <View style={{flexGrow: 1}}>
              <Text style={{fontSize: 12, color: '#555', marginBottom: 4}}>Score card Periode</Text>
              <Text style={{fontFamily: 'Rubik', fontWeight: 500}}>{format(filterDate.from, 'EEEE, dd MMM yyyy', {locale: id})} – {format(filterDate.to, 'EEEE, dd MMM yyyy', {locale: id})}</Text>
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
    // console.log(chart.map(i=>({
    //   tanggal: format(parse(i.x, 'yyyy-MM-dd', new Date()), 'dd MMM'),
    //   score: parseFloat(i.y)
    // })))
    setSummary({
      score,
      chart: chart.map(i=>({
        tanggal: format(parse(i.x, 'yyyy-MM-dd', new Date()), 'dd MMM',{locale: id}),
        score: parseFloat(i.y)
      })),
      rank,
      participants
      // [
      //   {
      //     "id": 'chs',
      //     "color": "hsl(225, 70%, 50%)",
      //     "data": chart.map(i=>({...i, x: format(parse(i.x, 'yyyy-MM-dd', new Date()), chart.length > 20 ? 'dd' : 'dd MMM', {locale: id}) } ))
      //   }
      // ]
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

  function getSummaryData() {
    return data.data.summary
  }

  function onChangeDate(e) {
    setPicker(false)

    setFilterDate({
      from: date.from,
      to: date?.to ?? date.from
    })

    // setFilterDate(date)
  }

  useEffect(()=>{
    const query = {}

    if (search.get('user_id')) {
      query.user_id = search.get('user_id')
    }

    if (filterDate) {
      query.date_start = format(filterDate.from,'yyyy-MM-dd'),
      query.date_end = format(filterDate.to,'yyyy-MM-dd')
    } else {
      query.date_start = format(initialRange.from,'yyyy-MM-dd'),
      query.date_end = format(initialRange.to,'yyyy-MM-dd')
    }

    const queryParams = {
      foo: 'value',
      bar: 2,
  }

    router.push(`/statistik?${new URLSearchParams(query)}`)

  }, [filterDate])


  const Loader = () => <div className="flex-1 flex items-center justify-center">
    <div className="flex flex-col items-center justify-center">
      <RefreshCw className="animate-spin text-slate-500" size={36} strokeWidth={1} />
      <div className="mt-2">Memuat data</div>
    </div>
  </div>

  return <>
    <div className="bg-white py-4 pr-4 flex items-center sticky top-0 border-b z-10">
      {
        user && (
          <Link href="/leaderboard">
            <Button variant="ghost"><ArrowLeft /></Button>
          </Link>
        )
      }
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
              <PDFDownloadLink document={<Report />} fileName={`scorecard-${user ? user.name : sessionUser.name}-${format(filterDate.from, "dd MM yy")}–${format(filterDate.to, "dd MMM yy")}.pdf`}>
                {({ blob, url, loading, error }) =>
                  loading ? <RefreshCw size={16} className='animate-spin' /> : <Download size={16} />
                }
              </PDFDownloadLink>
            </Button>
          )
        }

      </div>

    </div>

    {/* <pre className='w-full overflow-auto' dangerouslySetInnerHTML={{__html: JSON.stringify(sessionUser, null , 2)}}></pre>
    <pre className='w-full overflow-auto' dangerouslySetInnerHTML={{__html: JSON.stringify(user, null , 2)}}></pre> */}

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
                {/* <div className="w-[40px]">
                  <ResponsiveLine
                    data={summary.chart}
                    layers={['axes']}
                    yScale={{
                      type: 'linear',
                      min: 'auto',
                      max: 100,
                      stacked: true,
                      reverse: false
                    }}
                    axisBottom={null}
                    width={40}
                    margin={{ top: 40, right: 20, bottom: 60, left: 40 }}
                  />
                </div>
                <div className="flex overflow-x-auto whitespace-nowrap mr-4">
                  <div className={`flex-shrink-0 w-[800px]`}>
                    <ResponsiveLine
                      data={summary.chart}
                      margin={{ top: 40, right: 50, bottom: 60, left: 30 }}
                      xScale={{ type: 'point' }}
                      curve='linear'
                      yScale={{
                        type: 'linear',
                        min: 'auto',
                        max: 100,
                        stacked: true,
                        reverse: false
                      }}
                      yFormat=" >-.2f"
                      axisTop={null}
                      axisRight={null}
                      axisBottom={{
                        tickSize: 5,
                        tickPadding: 5,
                        tickRotation: -45,
                        legend: 'Tanggal',
                        legendOffset: 50,
                        legendPosition: 'middle',
                        truncateTickAt: 0
                      }}
                      pointSize={8}
                      colors="#0d9488"
                      lineWidth={1}
                      pointColor="#0d9488"
                      pointBorderWidth={1}
                      pointBorderColor="#0d9488"
                      useMesh={true}
                      enableGridX={false}
                      enableCrosshair={false}
                      axisLeft={null}
                      tooltip={(input) => {
                        return (
                          <div className='text-sm bg-white shadow-lg rounded-md py-1 px-2'>
                            <strong>Tanggal {input.point.data.x}</strong>: {input.point.data.y}%
                          </div>
                      )}}
                    />
                  </div>
                </div> */}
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
                      <Link href={`/statistik-detail?id=${task.id}${search.get('user_id') ? `&user_id=${search.get('user_id')}` : ''}&${new URLSearchParams({date_start:format(filterDate.from,'yyyy-MM-dd'), date_end: format(filterDate.to,'yyyy-MM-dd')})}`}>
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
                      {/* <div className="mt-2 pb-2">
                        <WeekbarHistory task={task} history={task.history} />
                      </div> */}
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
          {/* <DrawerDescription className="mb-8">
            {task.info}
          </DrawerDescription> */}
        </DrawerHeader>
        <Calendar
          selected={date}
          onSelect={setDate}
          mode="range"
          defaultMonth={initialRange.from}
          disabled={(date) => {
            if (!activePackage) return false
            return !isWithinInterval(date, activePackage.ranges) || date > today
          }}
          initialFocus
          className="w-full"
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

export default function StatistikPage() {
  return (
    <Suspense>
      <Statistik/>
    </Suspense>
  )
}