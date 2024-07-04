import {Check, Droplet, X } from 'lucide-react'
import TaskDialog from './task-dialog'

export default function Task({task, onUpdate = (val) => { }}) {

  return <TaskDialog task={task} onUpdate={(val)=>{onUpdate(val)}}>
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
        <div className='text-sm text-slate-500'>{task.info}</div>
        {task.forbidden && <div className='text-sm text-slate-500 mt-2'>Sedang halangan</div>}
        {task.note && <div className='text-sm text-slate-500 mt-2'>{task.note}</div>}
      </div>
    </div>
  </TaskDialog>
}