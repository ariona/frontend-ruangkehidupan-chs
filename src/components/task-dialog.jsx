import { useState } from "react"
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
import { Button } from './ui/button'
import { Switch } from './ui/switch'
import { Label } from './ui/label'

export default function TaskDialog({children, task, onUpdate}) {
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
    {children}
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
        <Button onClick={() => updateTask(false)} className="flex-1 text-red-700 border-red-700" variant="outline"><span className="text-xl mr-2">😢</span> {value.forbidden ? 'Sedang Berhalangan': 'Tidak Mengerjakan'}</Button>
      </DrawerClose>
    </DrawerFooter>
  </DrawerContent>
</Drawer>
}