'use client'

import { Button } from "@/components/ui/button";
import { useSession } from "@/context/session-context";
import {BookCheck} from 'lucide-react'
import { useEffect, useState } from "react";
import sortBy from 'lodash.sortby'
import { ArrowRight } from "lucide-react";
import { LogOut } from "lucide-react";
import { RefreshCw } from "lucide-react";

export default function ProfilePage () {

  const {user,invoices, isMember,initialized, logout, activePackage, packages} = useSession()
  const [packageIndex, setPackageIndex] = useState(-1)

  useEffect(()=>{
    if (!initialized || !activePackage) return

    setPackageIndex(packages.findIndex(i=>i.id == activePackage.id))

  },[initialized, activePackage])

  const Loader = () => <div className="flex-1 flex items-center justify-center">
    <div className="flex flex-col items-center justify-center">
      <RefreshCw className="animate-spin text-slate-500" size={36} strokeWidth={1} />
      <div className="mt-2">Memuat data</div>
    </div>
  </div>

  if (!initialized) return <Loader/>

  return <>
    <div className={`bg-slate-800 px-2 min-h-[200px] ${activePackage ? 'pb-10' : 'pb-4'} flex items-end tracking-tight`}>
      <div className="p-4">
        <h2 className="font-bold text-lg text-slate-100 leading-none">{user.name}</h2>
        <span className="text-slate-400 text-sm">{user.email || user.phone}</span>
      </div>
    </div>

    {
      activePackage && (
        <div className="-mt-10 bg-white shadow-sm mx-4 rounded-md px-4 py-2 flex flex-wrap gap-4 items-center">
          <div className="w-12 h-12 bg-teal-50 grid place-items-center rounded-full border border-teal-200">
            <BookCheck strokeWidth={1.5} size={32} className="text-teal-600" />

          </div>
          <div className="flex-1 py-2">
            <h2 className="font-bold leading-none mb-1">{activePackage.label}</h2>
            <div className="text-sm text-slate-400 leading-tight">{activePackage.description}</div>
          </div>
          {/* <div className="w-auto text-right">
            <Button variant="outline">Upgrade</Button>
          </div> */}
        </div>
      )
    }

    {
      <div className="p-4">
        {
          (activePackage == null || activePackage.price < 1000000) && (
            <>
              <h2 className="font-bold mb-4 -text-lg border-l-4 border-yellow-500 pl-4 py-2 mt-4 uppercase">Upgrade Paket</h2>
              {/* // http://ruangkehidupan.test:3001/event/perjalanan-90-hari/checkout?amount=750000 */}

              <div className="flex flex-wrap -mx-2">
                {
                  packages.slice(packageIndex+1).map(i=>(
                    <div className="basis-1/2 flex-1 p-2" key={i.id} >
                      <a href={`http://ruangkehidupan.test:3001/event/perjalanan-90-hari/checkout?amount=${i.price}`} target="_blank" className="block border p-4 bg-white shadow-sm rounded-lg hover:shadow-xl transition cursor-pointer">
                        <div className="w-full">
                          <div className="flex-1 mb-4">
                            <h2 className="font-bold">{i.label}</h2>
                            <div className="text-sm text-slate-500">{i.description}</div>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="font-bold text-yellow-500">Rp {i.price.toLocaleString()}</div>
                            <ArrowRight />
                          </div>
                        </div>

                      </a>
                    </div>
                  ))
                }
              </div>
            </>
          )
        }
      </div>
    }

    <div className="mt-8 p-4">
      <Button onClick={logout} className="w-full" variant="outline"><LogOut strokeWidth={1.5} className="mr-2" size={16} /> Logout</Button>
    </div>
  </>
}