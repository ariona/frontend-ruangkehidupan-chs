'use client';

import { parse } from 'date-fns';
import Cookies from 'js-cookie';
import reverse from 'lodash.reverse';
import orderBy from 'lodash.orderby';
import { useRouter } from 'next/navigation';
import {useState, useEffect, createContext, useContext } from 'react';

const SessionContext = createContext(undefined);

const packages = [
  {
    id: 'trial',
    label: 'Paket Trial',
    description: 'Ceklis 7 Hari (7-13 Juli 2024)',
    price: 10000,
    ranges: {
      start: parse('2024-07-07', 'yyyy-MM-dd', new Date()),
      end: parse('2024-07-13 23:59','yyyy-MM-dd HH:mm', new Date()),
    }
  },
  {
    id: 'month',
    label: 'Paket 1 Bulan',
    description: 'Ceklis 1 Bulan (7 Juli - 7 Agustus 2024)',
    price: 150000,
    ranges: {
      start: parse('2024-07-07', 'yyyy-MM-dd', new Date()),
      end: parse('2024-08-07 23:59','yyyy-MM-dd HH:mm', new Date()),
    }
  },
  {
    id: 'full',
    label: 'Paket Full',
    description: 'Ceklis 3 Bulan (7 Juli - 7 Oktober 2024)',
    price: 300000,
    ranges: {
      start: parse('2024-07-07', 'yyyy-MM-dd', new Date()),
      end: parse('2024-10-07 23:59','yyyy-MM-dd HH:mm', new Date()),
    }
  },
  {
    id: 'full-3',
    label: 'Paket Family (3 Orang)',
    description: 'Ceklis 3 Bulan (7 Juli - 7 Oktober 2024)',
    price: 750000,
    ranges: {
      start: parse('2024-07-07', 'yyyy-MM-dd', new Date()),
      end: parse('2024-10-07 23:59','yyyy-MM-dd HH:mm', new Date()),
    }
  },
  {
    id: 'full-5',
    label: 'Paket Family (5 Orang)',
    description: 'Ceklis 3 Bulan (7 Juli - 7 Oktober 2024)',
    price: 1200000,
    ranges: {
      start: parse('2024-07-07', 'yyyy-MM-dd', new Date()),
      end: parse('2024-10-07 23:59','yyyy-MM-dd HH:mm', new Date()),
    }
  }
]

const eventDate = {
  start: parse('2024-07-07', 'yyyy-MM-dd', new Date()),
  end: parse('2024-10-07 23:59','yyyy-MM-dd HH:mm', new Date()),
}

export function SessionProvider({ children }) {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [isMember, setIsMember] = useState(false)
  const [invoices, setInvoices] = useState([])
  const [initialized, setInitialized] = useState(false)
  const [activePackage, setActivePackage] = useState(null)
  const [activeInvoice, setActiveInvoice] = useState(null)
  const [enabledRanges, setEnabledRanges] = useState(null)
  const [limit, setLimit] = useState(null)
  const [rank, setRank] = useState(0)
  const [participants, setParticipants] = useState(0)

  useEffect(()=>{
    const tk = Cookies.get('token')

    // Session not logged in
    if (!tk) router.replace(`https://ruangkehidupan.id/login?r=${encodeURIComponent('https://chs.ruangkehidupan.id')}`)

    getSessionProfile(tk).then((user)=>{

      setToken(tk)
      setUser(user)

      getMemberStatus(tk).then(invoice=>{
        if (invoice.length) {
          setInvoices(invoice)
          setIsMember(invoice.length>0)
          getActivePackage(invoice)
        }
        setInitialized(true)
      }).catch(err=>{
        console.log('getMemberStatus', err)
      })

      // if (user.id == 6668) {
      //   const inv = [
      //     {
      //       id: 123,
      //       amount: 750000,
      //       access: [],
      //       user
      //     }
      //   ]
      //   setInvoices(inv)
      //   setIsMember(true)
      //   getActivePackage(inv)

      //   setInitialized(true)

      // } else {
        
      // }

    }).catch(err=>{
      console.log('getSessionProfile', err)
      // router.replace(`https://ruangkehidupan.id/login?r=${encodeURIComponent('https://chs.ruangkehidupan.id')}`)
    })

    // setInitialized(true)
  }, [])

  function getSessionProfile(token) {
    return new Promise(async (resolve, reject)=>{
      try {
        const request = await fetch(`${process.env.NEXT_PUBLIC_ENDPOINT}/user/profile`, { headers: { Authorization: token } })
        const response = await request.json()

        if (!request.ok) throw Error(response)
        setRank(response.data.chs_rank)
        setParticipants(response.data.user_joined_chs)
        resolve(response.data.user)
      } catch (error) {
        reject({
          status: false,
          message: 'System error',
          error
        })
      }
    })
  }

  function getMemberStatus(token) {
    return new Promise(async (resolve, reject)=>{
      try {
        const request = await fetch(`${process.env.NEXT_PUBLIC_ENDPOINT}/has_purchased/perjalanan-90-hari`, { headers: { Authorization: token } })
        const response = await request.json()

        if (!request.ok) throw Error(response)
        resolve(response.data)
      } catch (error) {
        reject({
          status: false,
          message: 'System error',
          error
        })
      }
    })
  }

  function getActivePackage(invoices){
    const memberLvl = orderBy(invoices, ['amount'],['desc']).map(i=>i.amount)
    setActiveInvoice(orderBy(invoices, ['amount'],['desc'])[0])

    switch(memberLvl[0]){
      case 10000:
        setActivePackage(packages.find(i=>i.id == 'trial'))
        break;
      case 150000:
        setActivePackage(packages.find(i=>i.id == 'month'))
        break;
      case 300000:
        setActivePackage(packages.find(i=>i.id == 'full'))
        break;
      case 750000:
        setActivePackage(packages.find(i=>i.id == 'full-3'))
        setLimit(2)
        break;
      case 1200000:
        setActivePackage(packages.find(i=>i.id == 'full-5'))
        setLimit(4)
        break;
      case 0:
        setActivePackage(packages.find(i=>i.id == 'demo'))
    }
  }

  function logout() {
    setToken(0)
    setUser(0)
    localStorage.removeItem('user')
    Cookies.remove('token',{domain: process.env.NEXT_PUBLIC_COOKIES_DOMAIN})

    router.replace('/login')
  }


  return (
    <SessionContext.Provider value={{user, token, isMember, invoices, initialized, activePackage, activeInvoice, packages, limit, setUser, setToken, logout,setActivePackage, setActiveInvoice, eventDate, rank, participants}}>
      {children}
    </SessionContext.Provider>
  );
}

export const useSession = () => useContext(SessionContext);