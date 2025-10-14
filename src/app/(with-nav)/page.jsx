'use client'


import HomeAdmin from "@/components/home-admin"
import HomeMember from "@/components/home-member"
import { useSession } from "@/context/session-context"
import { RefreshCw } from "lucide-react"
import { useEffect, useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function HomePage () {
  const {user, token } = useSession()

  useEffect(()=>{
    if (!user || !token) return
  },[user, token])

  

  const Loader = () => <div className="flex-1 flex items-center justify-center">
    <div className="flex flex-col items-center justify-center">
      <RefreshCw className="animate-spin text-slate-500" size={36} strokeWidth={1} />
      <div className="mt-2">Memuat data</div>
    </div>
  </div>

  if (!token) return <Loader/>

  return <>
    <div className="bg-white py-4 pr-4 flex items-center sticky top-0 border-b z-10">
      <h2 className="font-bold text-xl pl-4 flex-1">Event Saya</h2>
      <div className="relative flex gap-2">
        
      </div>

    </div>
    <div className="p-4">
      {user.role === 'eo' ? (
        <Tabs defaultValue="admin" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="admin">Produk CHS Saya</TabsTrigger>
            <TabsTrigger value="member">CHS Saya</TabsTrigger>
          </TabsList>
          <TabsContent value="admin">
            <HomeAdmin />
          </TabsContent>
          <TabsContent value="member">
            <HomeMember />
          </TabsContent>
        </Tabs>
      ) : (
        user.role === 'admin' ? <HomeAdmin /> : <HomeMember />
      )}
    </div>


  </>
}