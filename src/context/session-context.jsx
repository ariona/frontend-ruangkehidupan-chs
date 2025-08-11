'use client';

import { parse } from 'date-fns';
import Cookies from 'js-cookie';
import orderBy from 'lodash.orderby';
import { useRouter } from 'next/navigation';
import {useState, useEffect, createContext, useContext } from 'react';

const SessionContext = createContext(undefined);

export function SessionProvider({ children }) {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [limit, setLimit] = useState(1)
  const [rank, setRank] = useState(0)
  const [participants, setParticipants] = useState(0)

  useEffect(()=>{
    const tk = Cookies.get('token')
    // Session not logged in
    if (!tk) router.replace(`https://ruangkehidupan.id/login?r=${encodeURIComponent('https://chs.ruangkehidupan.id')}`)

    getSessionProfile(tk).then((user)=>{

      setToken(tk)
      setUser(user)

    }).catch(err=>{
      console.log('getSessionProfile', err)
    })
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

  function logout() {
    setToken(0)
    setUser(0)
    localStorage.removeItem('user')
    Cookies.remove('token')
    Cookies.remove('token',{domain: process.env.NEXT_PUBLIC_COOKIES_DOMAIN})

    router.replace('/login')
  }


  return (
    <SessionContext.Provider value={{user, token, limit, setUser, setToken, logout, rank, participants}}>
      {children}
    </SessionContext.Provider>
  );
}

export const useSession = () => useContext(SessionContext);