'use client'
import {format, startOfWeek, endOfWeek, addDays, subDays, eachDayOfInterval, isToday, isSameDay, isWithinInterval} from 'date-fns'
import {id} from 'date-fns/locale'
import { Suspense, useEffect, useState } from 'react'
import {ChevronLeft, ChevronRight} from 'lucide-react'
export default function Weekbar({
  selected = new Date(),
  onSelected=(val)=>{},
  disableTomorrow = true,
  enabledRanges = null, // {start,end}
}) {
  const today = new Date()

  function onSelectDate(date) {
    const isFuture = date > today

    if (enabledRanges) {
      const {start, end} = enabledRanges
      if (disableTomorrow && isFuture) return console.log('future disabled')
      if (!isWithinInterval(date, {start, end})) return console.log('date not it range')
    }

    onSelected(date)
  }


  function getDays(activeDate) {
    const start = startOfWeek(activeDate, {weekStartsOn:1})
    const end = endOfWeek(activeDate, {weekStartsOn:1})

    const weekDays = eachDayOfInterval({start, end})
    return <div className="grid grid-cols-7 gap-1 sm:gap-2">
      {
        weekDays.map((date, index)=>{
          const c = isToday(date)
          const isSelected = isSameDay(selected, date)
          const isFuture = date > today
          return <div
            key={format(date,'yyyy-MM-dd')}
            onClick={()=> onSelectDate(date)}
            className={`flex flex-col relative text-center rounded-xl overflow-hidden cursor-pointer select-none ${isSelected ? 'bg-gradient-to-b from-sky-50 to-sky-200' : 'bg-slate-50'} ${isFuture || (enabledRanges && !isWithinInterval(date, {start: enabledRanges.start, end: enabledRanges.end})) ? 'opacity-40 cursor-not-allowed' : '' }`}
          >
            <div className={`py-1 px-2 pb-3 text-sm tracking-tight font-[500] text-slate-700`}>
              {format(date, 'E', {locale: id})}
            </div>
            <div className={`py-2 px-1 text-md -mt-2 rounded-t-xl ${isSelected ? 'bg-sky-200 font-bold text-sky-900 drop-shadow-sm' : 'bg-slate-100'}`}>
              {format(date, 'd',{locale: id})}
            </div>

            {c && <div className="absolute bottom-0 inset-x-0 mx-auto w-10 h-1.5 rounded-t-md bg-pink-600 bg-opacity-75"></div>}
          </div>
        })
      }
    </div>
  }


  return <Suspense>
    { getDays(selected)}
  </Suspense>
}