'use client'

import { Button } from "@/components/ui/button";
import { useSession } from "@/context/session-context";
import {BookCheck} from 'lucide-react'
import { useEffect, useState } from "react";
import sortBy from 'lodash.sortby'
import { ArrowRight } from "lucide-react";
import { LogOut } from "lucide-react";
import { RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Mail } from "lucide-react";
import { el } from "date-fns/locale";
import { Trash } from "lucide-react";
import { Trash2 } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogFooter, AlertDialogHeader } from "@/components/ui/alert-dialog";
import { AlertDialogTrigger } from "@radix-ui/react-alert-dialog";
import { AlertDialogTitle } from "@radix-ui/react-alert-dialog";
import { AlertDialogDescription } from "@radix-ui/react-alert-dialog";
import { AlertDialogCancel } from "@radix-ui/react-alert-dialog";

export default function ProfilePage () {

  const {user, invoices, isMember,initialized, logout, activePackage, activeInvoice, packages, token, limit, setActiveInvoice, rank} = useSession()
  const [packageIndex, setPackageIndex] = useState(-1)
  const [email, setEmail] =useState('')
  const [inviteError, setInviteError] = useState(false)

  useEffect(()=>{
    if (!initialized || !activePackage) return

    setPackageIndex(packages.findIndex(i=>i.id == activePackage.id))

  },[initialized, activePackage])

  async function onInvite() {
    try {
      const request = await fetch(`${process.env.NEXT_PUBLIC_ENDPOINT}/check-user/${email}`,{
        method: 'GET',
        headers: {Authorization: token}
      })
      const response = await request.json()

      if (request.ok) {
        const inviteRequest = await fetch(`${process.env.NEXT_PUBLIC_ENDPOINT}/add-access/${activeInvoice.id}/${response.data.id}`,{
          method: 'GET',
          headers:{Authorization: token}
        })
        const inviteResponse = await inviteRequest.json()

        setInviteError(false)

        setActiveInvoice(inviteResponse.data)
        setEmail('')
      } else {
        if (request.status == 404) {
          throw 404
        }
      }


    } catch (err) {
      console.log('error invite', err)
      setInviteError(err)
    }
  }

  async function onRemoveAccess(id) {
    try {
      const removeRequest = await fetch(`${process.env.NEXT_PUBLIC_ENDPOINT}/remove-access/${activeInvoice.id}/${id}`,{
        method: 'GET',
        headers:{Authorization: token}
      })
      const removeResponse = await removeRequest.json()

      setActiveInvoice(removeResponse.data)
      console.log(removeResponse)
    } catch (err) {
      console.log('error remove', err)
    }
  }

  const Loader = () => <div className="flex-1 flex items-center justify-center">
    <div className="flex flex-col items-center justify-center">
      <RefreshCw className="animate-spin text-slate-500" size={36} strokeWidth={1} />
      <div className="mt-2">Memuat data</div>
    </div>
  </div>

  if (!initialized) return <Loader/>

  return <>
    <div className={`bg-slate-800 px-2 min-h-[200px] ${activePackage ? 'pb-10' : 'pb-4'} flex items-end tracking-tight`}>
      <div className="p-4 flex w-full items-end">
        <div className="flex-1">
          <h2 className="font-bold text-xl text-slate-100 leading-none">{user.name}</h2>
          <span className="text-slate-400 text-sm">{user.email || user.phone}</span>
        </div>
        <div className="text-white text-right">
          <div className="text-2xl font-bold italic">#{rank}</div>
          <div className="text-slate-300 text-sm">Peringkat Leaderboard</div>
        </div>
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

    {/* <pre dangerouslySetInnerHTML={{__html: JSON.stringify(activePackage, null, 2)}}></pre> */}

    {
      <div className="p-4">
        {
          (activePackage == null || activePackage.price < 300000) && (
            <>
              <h2 className="font-bold mb-4 -text-lg border-l-4 border-yellow-500 pl-4 py-2 mt-4 uppercase">Upgrade Paket</h2>
              {/* // http://ruangkehidupan.test:3001/event/perjalanan-90-hari/checkout?amount=750000 */}

              <div className="flex flex-wrap -mx-2">
                {
                  packages.slice(packageIndex+1).map(i=>(
                    <div className="basis-1/2 flex-1 p-2" key={i.id} >
                      <a href={`https://ruangkehidupan.id/event/perjalanan-90-hari/checkout?amount=${i.price}`} target="_blank" className="block border p-4 bg-white shadow-sm rounded-lg hover:shadow-xl transition cursor-pointer">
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
    {
      (activePackage != null && activePackage.price >= 750000 && activeInvoice.user.id == user.id) && (
        <div className="p-4">
          <h2 className="font-bold mb-4 -text-lg border-l-4 border-yellow-500 pl-4 py-2 mt-4 uppercase">Invite User</h2>
          <div className="text-slate-500 prose">
            <p>Anda dapat mengundang {limit} anggota lagi untuk menggunakan aplikasi ini, pastikan email terdaftar di <a href="https://ruangkehidupan.id">RuangKehidupan.id</a></p>
          </div>
          {
            (activeInvoice.access.length < limit) && <>
              <div className="flex gap-2 mt-4">
                <Input value={email} onChange={e=>setEmail(e.target.value)} type="text" placeholder="Masukkan alamat Email" className="bg-white" />
                <Button disabled={!email} onClick={onInvite} className="flex gap-2"><Mail size={16} /> Invite</Button>
              </div>

              {
                (inviteError == 404)
                  ? <div className="bg-red-50 border border-red-100 p-2 text-sm mt-2">
                      <p>Email ini belum terdaftar di ruangkehidupan.id, Untuk mendaftar silahkan buka laman <a className="underline" target="_blank" href="https://ruangkehidupan.id/login">https://ruangkehidupan.id/login</a></p>
                    </div>
                  : <div></div>
                  // <div className="text-red-600 text-sm mt-2" dangerouslySetInnerHTML={{__html:JSON.stringify(inviteError)}}></div>
              }
            </>
          }

          {(activeInvoice.access.length > 0) && <>
            <h2 className="font-bold mt-8 mb-4">Member yang telah diinvite</h2>
            <div className="bg-white rounded-md overflow-hidden shadow-sm border">
              {
                activeInvoice.access.map(i=>(
                  <div key={i.id} className="py-2 px-4 flex space-between items-center hover:bg-slate-50">
                    <div className="flex-1">
                      <h3 className="font-bold">{i.name}</h3>
                      <span className="text-sm text-slate-500">{i.email} – {i.phone}</span>
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost"><Trash2 size={16} /></Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle className="font-bold">Hapus Akses</AlertDialogTitle>
                          <AlertDialogDescription>Hapus pengguna ini dari akses ceklis?</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel asChild>
                            <Button variant="ghost">Batal</Button>
                          </AlertDialogCancel>
                          <AlertDialogAction onClick={()=>onRemoveAccess(i.id)}>Hapus</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                ))
              }
            </div>
          </>}

        </div>
      )
    }

    {/* <div className="mt-8 p-4">
      <Button onClick={logout} className="w-full" variant="outline"><LogOut strokeWidth={1.5} className="mr-2" size={16} /> Logout</Button>
    </div> */}
  </>
}