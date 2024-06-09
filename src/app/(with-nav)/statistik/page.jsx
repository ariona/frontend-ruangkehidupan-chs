'use client'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { useState } from 'react'
import { eachDayOfInterval, endOfMonth, startOfMonth } from 'date-fns'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import WeekbarHistory from '@/components/week-history'
import { ResponsiveLine } from '@nivo/line'

export default function Statistik() {

  const start = startOfMonth(new Date())
  const end = endOfMonth(new Date())
  const dates = eachDayOfInterval({start,end})
  const [tasks, setTasks] = useState([
    {
        "id": 6,
        "title": "Sholat Qiyam",
        "info": "Sholat malam sebelum tidur",
        "type": "check",
        "history": [
          { date: new Date('2024-06-01'), forbidden: false, value: true},
          { date: new Date('2024-06-02'), forbidden: false, value: true},
          { date: new Date('2024-06-03'), forbidden: false, value: true},
          { date: new Date('2024-06-04'), forbidden: false, value: false},
          // { date: new Date('2024-06-05'), forbidden: false, value: false},
          { date: new Date('2024-06-07'), forbidden: false, value: false},
          { date: new Date('2024-06-08'), forbidden: true, value: false},
        ]
    },
    {
        "id": 7,
        "title": "Baca Al-Quran",
        "info": "Tilawah Quran rutin harian",
        "type": "quran",
        "history": []
    },
    {
        "id": 9,
        "title": "Sedekah",
        "info": "Sudah bersedekah hari ini? Sebelum orang lain, kita dulu yuk",
        "type": "check",
        "history": []
    },
    {
        "id": 10,
        "title": "Sholat Dhuha",
        "info": "Awali hari dengan sholat dhuha dulu yuk",
        "type": "check",
        "history": []
    },
    {
        "id": 11,
        "title": "Sholat Tahajud",
        "info": "Sholat malam setelah bangun tidur",
        "type": "check",
        "history": []
    }
])

  const statistik = [
    {
      "id": 'chs',
      "color": "hsl(225, 70%, 50%)",
      "data": [
        {"x": 1,"y": 80},
        {"x": 2,"y": 60},
        {"x": 3,"y": 70},
        {"x": 4,"y": 0},
        {"x": 5,"y": 0},
        {"x": 6,"y": 90},
        {"x": 7,"y": 92},
        {"x": 8,"y": 80},
        {"x": 9,"y": 60},
        {"x": 10,"y": 70},
        {"x": 11,"y": 0},
        {"x": 12,"y": 0},
        {"x": 13,"y": 90},
        {"x": 14,"y": 92},
        {"x": 15,"y": 80},
        {"x": 16,"y": 60},
        {"x": 19,"y": 70},
        {"x": 20,"y": 0},
        {"x": 21,"y": 0},
        {"x": 22,"y": 90},
        {"x": 23,"y": 92},
        {"x": 24,"y": 80},
        {"x": 25,"y": 60},
        {"x": 26,"y": 70},
        {"x": 27,"y": 0},
        {"x": 28,"y": 0},
        {"x": 29,"y": 90},
        {"x": 30,"y": 92},

      ]
    }
  ]

  return <>
    <div className="bg-white py-4 px-4 flex items-center sticky top-0 border-b gap-4 z-10">
      {/* <Link href="/chs">
        <Button variant="ghost"><ArrowLeft /></Button>
      </Link> */}
      <h2 className="font-bold text-xl">Statistik</h2>
    </div>

    <div className="bg-white mb-4 py-4 pb-0 border-b">
      <div className="aspect-[16/9] w-full flex">
        <div className="w-[40px]">
          <ResponsiveLine
            data={statistik}
            layers={['axes']}
            axisBottom={null}
            width={40}
            margin={{ top: 40, right: 20, bottom: 60, left: 40 }}
          />
        </div>
        <div className="flex overflow-x-auto whitespace-nowrap mr-4">
          <div className="flex-shrink-0 w-[600px]">
            <ResponsiveLine
              data={statistik}
              margin={{ top: 40, right: 20, bottom: 60, left: 10 }}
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
                tickRotation: 0,
                legend: 'Tanggal',
                legendOffset: 36,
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
        <div className="flex-1 py-4 border-r">
          <div className="text-sm text-slate-500">Skor</div>
          <div className="text-xl font-bold text-teal-800">80%</div>
        </div>
        <div className="flex-1 py-4">
          <div className="text-sm text-slate-500">Rata-rata</div>
          <div className="text-xl font-bold text-teal-800">40%</div>
        </div>
      </div>
    </div>

    <h2 className='text-lg font-bold mx-4 mb-4 mt-8'>Ceklis Amalan</h2>
    {
      tasks.map(task=>{
        return (
          <div className="mx-4 mb-4" key={task.id} >
            <Link href={`/statistik-detail?id=${task.id}`}>
              <div className='bg-white rounded-md shadow-sm p-4'>
                <div className="flex gap-4 items-center">
                  <div className="flex-1">
                    <h2 className="font-bold">{task.title}</h2>
                    {/* <div className="text-sm text-slate-500">{task.info}</div> */}
                  </div>
                  <ChevronRight strokeWidth={1.5} className='text-slate-500' />
                </div>
                <div className="mt-2">
                  <WeekbarHistory history={task.history} />
                </div>
                <div className="flex">

                </div>
              </div>
            </Link>
          </div>
        )
      })
    }

  </>
}