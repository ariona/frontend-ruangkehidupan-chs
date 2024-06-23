'use client'
import {format, startOfWeek, endOfWeek, addDays, subDays, eachDayOfInterval, isToday, isSameDay, isWithinInterval} from 'date-fns'
import {id} from 'date-fns/locale'
import { Suspense, useEffect, useState } from 'react'
import {trackRecord} from 'date-streaks'
import TaskDialog from './task-dialog'
import { useSession } from '@/context/session-context'

export default function WeekbarHistory({
  task,
  history,
  enabled= true
}) {
  const {token, activePackage} = useSession()
  const today = new Date()
  const [historyValue, setHistoryValue] = useState([])

  useEffect(()=>{
    setHistoryValue(history)
  },[])

  function isCompleted(date) {
    const data = historyValue.find(i=>isSameDay(i.date, date))

    const records = trackRecord({dates:historyValue.map(i=>i.date),length: 7})

    if (data) {
      return <div className={`absolute z-[-1] inset-y-1 left-1/2 -translate-x-1/2 m-auto aspect-square rounded-full border-2 ${data.value == true ? 'border-green-500 bg-green-50' : data.forbidden ? 'border-pink-500 bg-pink-50' : 'border-red-500 bg-red-50'}`}></div>
    } else if (date < today && !isSameDay(date, today)) {
      return <div className={`absolute z-[-1] inset-y-1 left-1/2 -translate-x-1/2 m-auto aspect-square rounded-full border-2 border-yellow-500 bg-yellow-50`}></div>
    } else {
      return null
    }
  }

  async function onUpdate(date, val) {

    const idx = historyValue.findIndex(i=>{
      return format(i.date, 'yyyy-MM-dd') == format(date, 'yyyy-MM-dd')
    })

    const data = {
      "date": format(date, 'yyyy-MM-dd'),
      "activity": {
        "id": val.id,
        "note": val.note ?? '',
        "forbidden": val.forbidden ?? false,
        "value": val.value
      }
    }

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
        date,
        doing_at: date.toString(),
        forbidden: data.activity.forbidden,
        note: data.activity.note,
        value: data.activity.value,
        id: data.activity.id
      }
      // Update history
      if (idx < 0) {
        setHistoryValue([
          ...historyValue,
          updatedData
        ])
      } else {
        setHistoryValue([
          ...historyValue.slice(0, idx),
          updatedData,
          ...historyValue.slice(idx+1),
        ])
      }

      // console.log(response)
    } catch (err) {
      console.log(err)
    }
    console.log(date, val)
  }

  function getDays(activeDate) {
    const start = startOfWeek(activeDate, {weekStartsOn:1})
    const end = endOfWeek(activeDate, {weekStartsOn:1})

    const weekDays = eachDayOfInterval({start, end})

    return <div className="grid grid-cols-7 gap-2 px-4">
      {
        weekDays.map(date=>{
          const c = isToday(date)
          const isFuture = date > today
          const hasActivePackage = activePackage && isWithinInterval(date, activePackage.ranges)

          const trigger = <div
            key={format(date,'yyyy-MM-dd')}
            className={`flex flex-col relative text-center rounded-xl cursor-pointer select-none ${(isFuture || !hasActivePackage) && 'opacity-50 cursor-not-allowed' }`}
          >
            <div className={`py-1 text-sm text-slate-500`}>
              {format(date, 'E', {locale: id})}
            </div>
            <div className={`relative py-2 px-1 min-h-[48px] grid place-items-center text-sm rounded-t-xl z-[1] ${c && 'font-bold'}`}>
              {isCompleted(date)}
              {format(date, 'd',{locale: id})}
            </div>
          </div>

          if (isFuture || !hasActivePackage || !enabled) return trigger

          return <TaskDialog task={task} key={date.toString()} onUpdate={val=>onUpdate(date, val)}>
            {trigger}
          </TaskDialog>
        })
      }
    </div>
  }


  return <Suspense>
    { getDays(today)}
  </Suspense>
}