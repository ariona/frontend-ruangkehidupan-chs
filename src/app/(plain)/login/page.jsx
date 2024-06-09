'use client'
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Cookies from "js-cookie";
import { Eye, EyeOff } from 'lucide-react'
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage(){
  const router = useRouter()
  const [visible, setVisible]=useState(false)
  const [email, setEmail]=useState('')
  const [password, setPassword]=useState('')
  const [error, setError] = useState(false)

  async function onSubmit(e){
    e.preventDefault()

    try {
      const response = await fetch(process.env.NEXT_PUBLIC_ENDPOINT + '/login', {
        method: 'post',
        headers:{ 'Content-Type': 'application/json' },
        body: JSON.stringify({email,password})
      })
      const responseJson = await response.json()

      if (!responseJson.status) throw responseJson.message

      console.log(responseJson)

      // Cookies.set('token', `${responseJson.data.token_type} ${responseJson.data.access_token}`,{domain: process.env.NODE_ENV == 'development' ? '' : '.ruangkehidupan.id'})
      Cookies.set('token', `${responseJson.data.token_type} ${responseJson.data.access_token}`)

      router.replace('/chs')
    } catch (err) {
      console.log('error fetch', err)
      setError(err)
    }


  }

  return <div className="absolute inset-0 flex flex-col">
    <div className="flex-1 flex flex-col items-center justify-center">
      <form onSubmit={onSubmit} className="p-8 w-full">
        <img src="/logo-chs.png" className="h-[100px] mx-auto mb-12" />

        {
          error && <div className="border border-red-300 bg-red-50 py-2 px-4 text-sm rounded-md mb-4 text-center font-[500]">{JSON.stringify(error)}</div>
        }

        <div className="mb-2">
          <Label>Alamat Email</Label>
          <Input value={email} onChange={e=>setEmail(e.target.value)} className="bg-white" placeholder="Masukkan alamat email" required/>
        </div>
        <div className="mb-2">
          <Label>Password</Label>
          <div className="relative">
            <Input value={password} onChange={e=>setPassword(e.target.value)} className="bg-white" placeholder="Masukkan kata sandi" type={visible?'text':'password'} required/>
            <Button onClick={()=>setVisible(!visible)} variant="ghost" className="absolute right-0 top-0">
              {
                visible ? <EyeOff/> : <Eye/>
              }
            </Button>
          </div>
        </div>
        <div className="flex mt-4">
          <Button type="button" variant="link" className="px-0">Lupa password?</Button>
          <Button type="submit" className="ml-auto px-8">Masuk</Button>
        </div>
      </form>
    </div>

    <div className="mt-auto text-sm text-center py-8 text-slate-500">Copyright &copy; 2024 by RuangKehidupan.id</div>
  </div>
}