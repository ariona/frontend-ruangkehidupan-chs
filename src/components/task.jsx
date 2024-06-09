import {Check, Droplet, X } from 'lucide-react'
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
import { useState } from "react"
import { Button } from './ui/button'
import { Switch } from './ui/switch'
import { Label } from './ui/label'

export default function Task({task, onUpdate = (val) => { }}) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState(task)

  function updateTask(data) {
    const updatedTask = {
      ...value,
      value: data
    }
    onUpdate(updatedTask)
  }

  return <Drawer open={open} onOpenChange={setOpen}>
    <DrawerTrigger asChild>
      <div className='flex gap-4 px-4 items-center border-slate-200 cursor-pointer hover:bg-slate-100 transition'>
        <div className={`w-10 h-10 rounded-full shadow-sm border-2 border-white grid place-items-center ${task.value == null ? 'bg-slate-200' : task.value == true ? 'bg-teal-500' : task.forbidden ? 'bg-pink-500' : 'bg-red-500'}`}>
          {
            task.value == null
              ? <div></div>
              : task.value == true
                ? <Check size={18} className='text-teal-50' strokeWidth={3}/>
                : task.forbidden
                  ? <Droplet size={18} className='text-pink-50' strokeWidth={3}/>
                  : <X size={18} className='text-red-50' strokeWidth={3}/>
          }
        </div>
        <div className="flex-1 py-3 min-h-[64px] border-b flex flex-col justify-center">
          <h2 className='font-semibold leading-tight'>{task.title}</h2>
          {task.forbidden && <div className='text-sm text-slate-400'>Sedang halangan</div>}
          {task.note && <div className='text-sm text-slate-400'>{task.note}</div>}
        </div>
      </div>
    </DrawerTrigger>
    <DrawerContent className="max-w-[640px] mx-auto">
      <DrawerHeader className="text-left">
        <DrawerTitle className="mb-2">
          <div className="text-sm font-normal text-slate-500 mb-2">Apakah kakak sudah mengerjakan</div>
          {task.title}?
        </DrawerTitle>
        {/* <DrawerDescription className="mb-8">
          {task.info}
        </DrawerDescription> */}
      </DrawerHeader>
      {
        // Automatically add haid check for task with these keyword
        ['sholat','shalat','salat','solat','quran','mulk','kahfi','one day one','qur\'an'].some(i=>(task.title+' '+task.info).toLowerCase().includes(i)) && (
          <Label className="flex items-center gap-2 px-4 mb-4">
            <Switch checked={value.forbidden} onCheckedChange={val=>setValue({...value,forbidden: val})} />

            Sedang berhalangan (Haid)
          </Label>
        )
      }
      <DrawerFooter className="pt-2 flex flex-col gap-2">
        <DrawerClose asChild>
          <Button disabled={value.forbidden} onClick={()=>updateTask(true)} className="flex-1 text-teal-700 border-teal-700" variant="outline"><span className="text-xl mr-2">🥰</span> Alhamdulillah Sudah</Button>
        </DrawerClose>
        <DrawerClose asChild>
          <Button onClick={() => updateTask(false)} className="flex-1 text-red-700 border-red-700" variant="outline"><span className="text-xl mr-2">😢</span> Tidak Mengerjakan</Button>
        </DrawerClose>
      </DrawerFooter>
    </DrawerContent>
  </Drawer>
}