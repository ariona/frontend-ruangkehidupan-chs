'use client'
import { Button } from '@/components/ui/button'
import {format, startOfWeek, endOfWeek, addDays, subDays, eachDayOfInterval, isToday, isSameDay} from 'date-fns'
import {id} from 'date-fns/locale'
import { Suspense, useEffect, useState } from 'react'
import {ChevronLeft, ChevronRight} from 'lucide-react'
import {trackRecord} from 'date-streaks'
export default function Weekbar({
  history
}) {
  const today = new Date()

  function isCompleted(date) {
    const data = history.find(i=>isSameDay(i.date, date))

    const records = trackRecord({dates:history.map(i=>i.date),length: 7})
    // const emptyVal = Object.keys(records).filter(key =>records[key] === false);
    // console.log(emptyVal)

    if (data) {
      return <div className={`absolute z-[-1] inset-y-1 left-1/2 -translate-x-1/2 m-auto aspect-square rounded-full border-2 ${data.value == true ? 'border-green-500 bg-green-50' : data.forbidden ? 'border-pink-500 bg-pink-50' : 'border-red-500 bg-red-50'}`}></div>
    } else if (date < today && !isSameDay(date, today)) {
      return <div className={`absolute z-[-1] inset-y-1 left-1/2 -translate-x-1/2 m-auto aspect-square rounded-full border-2 border-yellow-500 bg-yellow-50`}></div>
    } else {
      return null
    }
  }

  function getDays(activeDate) {
    const start = startOfWeek(activeDate, {weekStartsOn:1})
    const end = endOfWeek(activeDate, {weekStartsOn:1})

    const weekDays = eachDayOfInterval({start, end})
    // console.log(eachDayOfInterval({start, end}))
    return <div className="grid grid-cols-7 gap-2">
      {
        weekDays.map(date=>{
          const c = isToday(date)
          const isFuture = date > today
          return <div
            key={date.toString()}
            className={`flex flex-col relative text-center rounded-xl cursor-pointer select-none ${isFuture && 'opacity-50 cursor-not-allowed' }`}
          >
            <div className={`py-1 text-sm text-slate-500`}>
              {format(date, 'E', {locale: id})}
            </div>
            <div className={`relative py-2 px-1 text-sm rounded-t-xl z-[1] ${c && 'font-bold'}`}>
              {isCompleted(date)}
              {format(date, 'd',{locale: id})}
            </div>
          </div>
        })
      }
    </div>
  }


  return <Suspense>
    { getDays(today)}
  </Suspense>
}