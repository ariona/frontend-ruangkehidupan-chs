import { Button } from "@/components/ui/button";
import {BookCheck} from 'lucide-react'

export default function ProfilePage () {
  return <>
    <div className="bg-slate-800 px-2 min-h-[200px] pb-10 flex items-end tracking-tight">
      <div className="p-4">
        <h2 className="font-bold text-lg text-slate-100 leading-none">Rian Ariona</h2>
        <span className="text-slate-400 text-sm">helloariona@gmail.com</span>
      </div>
    </div>
    <div className="-mt-10 bg-white shadow-sm mx-4 rounded-md px-4 py-2 flex flex-wrap gap-4 items-center">
      <div className="w-12 h-12 bg-teal-50 grid place-items-center rounded-full border border-teal-200">
        <BookCheck strokeWidth={1.5} size={32} className="text-teal-600" />

      </div>
      <div className="flex-1 py-2">
        <h2 className="font-bold leading-none mb-1">Paket Trial</h2>
        <div className="text-sm text-slate-400 leading-tight">7 days ceklis (7-13 Juli 2024)</div>
      </div>
      {/* <div className="w-auto text-right">
        <Button variant="outline">Upgrade</Button>
      </div> */}
    </div>
    
    <div className="p-4">
      <h2 className="font-bold">Upgrade Paket</h2>
    </div>
  </>
}