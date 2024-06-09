'use client'

import { Button } from "@/components/ui/button"
import Link from "next/link"
import {ArrowLeft} from 'lucide-react'
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { Calendar } from "@/components/ui/calendar-full"
import { summary } from 'date-streaks';
import { ResponsivePie } from '@nivo/pie'

function StatistikTask(){
  const search = useSearchParams()
  const taskId = search.get('id')

  const task = {
    "data": { // Ini data activitynya
      "id": 10,
      "title": "Sholat Dhuha",
      "info": "Awali hari dengan sholat dhuha dulu yuk",
    },
    "history": [ // Ini log activity dari user
      { date: new Date('2024-06-01'), forbidden: false, value: true},
      { date: new Date('2024-06-02'), forbidden: false, value: true},
      { date: new Date('2024-06-03'), forbidden: false, value: true},
      { date: new Date('2024-06-04'), forbidden: false, value: false},
      { date: new Date('2024-06-07'), forbidden: false, value: false},
      { date: new Date('2024-06-08'), forbidden: true, value: false},
    ]
  }

  const completedDays = task.history.filter(i=>i.value).map(i=>i.date);
  const forbiddenDays = task.history.filter(i=>i.forbidden).map(i=>i.date);
  const notCompletedDays = task.history.filter(i=>!i.forbidden && i.value == false).map(i=>i.date);
  const emptyDays = fillEmptyDates(completedDays, forbiddenDays)


  function fillEmptyDates(completedDays, forbiddenDays) {
    const filledDays = [...completedDays.map(i=>i.getDate()), ...forbiddenDays.map(i=>i.getDate()), ...notCompletedDays.map(i=>i.getDate())]
    const todayDate = new Date().getDate()

    const emptyDates = []

    for(let date=1; date < todayDate; date++) {
      if (filledDays.indexOf(date) == -1) {
        emptyDates.push(new Date(new Date().setDate(date)))
        // console.log('empty date', date)
      }
    }

    // console.log(emptyDates)

    return emptyDates
  }

  function getSummary(){
    const sum = summary({ dates: task.history.filter(i=>i.value).map(i=>i.date) })
    // console.log(sum)

    return <div className="p-4 text-center bg-white mb-4">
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
    </div>
  }

  function getChart() {
    const data = [
      {
        id: 'Mengerjakan',
        label: 'Mengerjakan',
        value: completedDays.length,
        color: '#4ade80'
      },
      {
        id: 'Berhalangan',
        label: 'Berhalangan',
        value: forbiddenDays.length,
        color: '#f472b6'
      },
      {
        id: 'Tidak mengerjakan',
        label: 'Tidak mengerjakan',
        value: notCompletedDays.length,
        color: '#dc2626'
      },
      {
        id: 'Terlewat',
        label: 'Terlewat',
        value: emptyDays.length,
        color: '#facc15'
      }
    ]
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
          arcLabelsTextColor={{
              from: 'color',
              modifiers: [
                  [
                      'darker',
                      2
                  ]
              ]
          }}
        />
      </div>
    </div>
  }

  return <>
    <div className="bg-white py-2 flex items-center sticky top-0 border-b gap-4 z-10">
      <Link href="/statistik">
        <Button variant="ghost"><ArrowLeft /></Button>
      </Link>
      <h2 className="font-bold">Detail Amalan</h2>
    </div>

    <div className="p-4 text-center bg-white">
      <h2 className="font-bold">{task.data.title}</h2>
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
    {/* <pre dangerouslySetInnerHTML={{__html: JSON.stringify(taskId, null, 2)}}></pre> */}
  </>
}

export default function StatistikDetail(){
  return <Suspense>
    <StatistikTask />
  </Suspense>
}