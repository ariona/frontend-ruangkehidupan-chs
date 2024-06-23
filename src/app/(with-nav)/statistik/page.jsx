'use client'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { useEffect, useState, Suspense } from 'react'
import { eachDayOfInterval, endOfMonth, format, parse, startOfMonth } from 'date-fns'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import WeekbarHistory from '@/components/week-history'
import { ResponsiveLine } from '@nivo/line'
import useSWR from 'swr'
import { useSession } from '@/context/session-context'
import { id } from 'date-fns/locale'
import { useSearchParams } from 'next/navigation'
import sha256 from 'crypto-js/sha256';
import { Mail } from 'lucide-react'
import { Phone } from 'lucide-react'
import { SquareUser } from 'lucide-react'
import { MapPin } from 'lucide-react'
import UserSummary from '@/components/user-summary'
import { RefreshCw } from 'lucide-react'

function Statistik() {

  const {token} = useSession()
  const search = useSearchParams()
  const buildURL = () =>{
    const url = process.env.NEXT_PUBLIC_ENDPOINT + '/chs/statistik'
    const params = {}

    if (search.get('user_id')) {
      params.user_id = search.get('user_id')
    }

    console.log(params)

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
    chart: [
      {
        "id": 'chs',
        "color": "hsl(225, 70%, 50%)",
        "data": []
      }
    ]
  })

  const [user, setUser] = useState(null)

  useEffect(()=>{
    if (!data) return

    setSummary({
      score: data.data.summary.score,
      chart: [
        {
          "id": 'chs',
          "color": "hsl(225, 70%, 50%)",
          "data": data.data.summary.chart.map(i=>({...i, x: format(parse(i.x, 'yyyy-MM-dd', new Date()), 'dd MMM', {locale: id}) } ))
        }
      ]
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

  const Loader = () => <div className="flex-1 flex items-center justify-center">
    <div className="flex flex-col items-center justify-center">
      <RefreshCw className="animate-spin text-slate-500" size={36} strokeWidth={1} />
      <div className="mt-2">Memuat data</div>
    </div>
  </div>

  if (isLoading || !data) return <Loader/>

  return <div className='pb-16'>
    <div className="bg-white py-4 pr-4 flex items-center sticky top-0 border-b z-10">
      {
        user && (
          <Link href="/leaderboard">
            <Button variant="ghost"><ArrowLeft /></Button>
          </Link>
        )
      }
      <h2 className="font-bold text-xl pl-4">Statistik Amalan</h2>
    </div>

    {
      user && <UserSummary user={user} />
    }

    <div className="bg-white mb-4 py-4 pb-0 border-b">
      <div className="aspect-[16/9] w-full flex">
        <div className="w-[40px]">
          <ResponsiveLine
            data={summary.chart}
            layers={['axes']}
            axisBottom={null}
            width={40}
            margin={{ top: 40, right: 20, bottom: 60, left: 40 }}
          />
        </div>
        <div className="flex overflow-x-auto whitespace-nowrap mr-4">
          <div className="flex-shrink-0 w-[600px]">
            <ResponsiveLine
              data={summary.chart}
              margin={{ top: 40, right: 50, bottom: 60, left: 30 }}
              xScale={{ type: 'point' }}
              curve='linear'
              yScale={{
                type: 'linear',
                min: 'auto',
                max: 'auto',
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
        </div>
      </div>

      <div className="flex text-center mt-4 border-t">
        <div className="flex-1 p-4 border-r text-left flex flex-col justify-center  items-start">
          <div className="font-bold text-lg">Skor</div>
          <p className="text-slate-500 text-sm">Skor keseluruhan</p>
        </div>
        <div className="w-[80px] text-md font-bold text-teal-800 flex items-center text-center p-4">
          <div className="pb-[100%] grid-place-items-center relative w-full">
            <div className={`absolute inset-0 grid place-items-center border-4 rounded-full ${summary.score < 33 ? 'border-red-500' : summary.score < 66 ? 'border-yellow-500' : 'border-green-500'}`}>
              {summary.score}
            </div>
          </div>
        </div>
      </div>
    </div>

    <h2 className='text-lg font-bold mx-4 mb-4 mt-8'>Ceklis Amalan</h2>
    {
      tasks.map(task=>{
        return (
          <div className="mx-4 mb-4" key={task.id} >
              <div className='bg-white rounded-md shadow-sm'>
                <Link href={`/statistik-detail?id=${task.id}${search.get('user_id') ? `&user_id=${search.get('user_id')}` : ''}`}>
                  <div className="flex gap-4 items-center p-4">
                    <div className="flex-1">
                      <h2 className="font-bold">{task.title}</h2>
                      {/* <div className="text-sm text-slate-500">{task.info}</div> */}
                    </div>
                    <ChevronRight strokeWidth={1.5} className='text-slate-500' />
                  </div>
                </Link>
                <div className="mt-2 pb-2">
                  <WeekbarHistory task={task} history={task.history} />
                </div>
              </div>
          </div>
        )
      })
    }

  </div>
}

export default function StatistikPage() {
  return (
    <Suspense>
      <Statistik/>
    </Suspense>
  )
}