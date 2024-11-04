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
    const tk = 'Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJhdWQiOiIzIiwianRpIjoiZmNiZjEwMmM4MTk2NDhhYjUwY2JjMTYyN2ViMTk3MjhkMWNhYjYzZDdkYzlhNDVhOWJiNWU4YTI0YWI4NmRiYzMwYTA1NGJhOTIzZTlkNTUiLCJpYXQiOjE3MzA2NDY3OTQuNjQ4ODE4LCJuYmYiOjE3MzA2NDY3OTQuNjQ4ODIyLCJleHAiOjE3NjIxODI3OTQuNjI2OTk1LCJzdWIiOiI2MTAwIiwic2NvcGVzIjpbXX0.06k8NMWHcCNfuvbUH578juMJlHESUsRWO-CqjUC1lUEdAmuGS3eb6bd1r4Ojf8c2cWK2wSHVjhs7-pIFqEpenwQP9SwsMzMyuuujJhl9syP171SmIdf1O0KwstrFrg8KhWeYFLzK_pBzZ4-XqQ-n4bMTo3KvYAumFzke3woo-1qSsu_993-0UvJciWCEWiI9jtzaxWOFptD_cOzv9D61WqHw2XQncea_dgEUwrjMc6eykSBC-XB7KhApynAZ1TebS_4GFHr_0gNadqj7p7tYSsZSiji7oYegcalyWEh0C5-yASyn_FEWiajS1NP4QRhsk5M2NCZDhUhLOPNKtYT8GmQapryEAiUgOifRPU1eewPtCJXRkHTYtyv1yA2KtgPcRAsVTgg_QadgOj3oIPYM2kUbNXl3uCk3kLXhh2MarF6kJqZn1RRkQ9UPPte3bvVaOhc8dMQnaCCPYECSMBpbTZDZ4gVkkiP2FfmVmD9ADgr1TQ6x2ZAScuv6wm6Wmqb8-mRED-QQ8XjvWeFB8qWj55haemMc5KWbKWrxC33uLFugZZNjub8lxT92J8u4yDwIaOOIyp_LEGH5IBh3DZotqYKxhDSZkoGPrEa1twZqdwRYhowuug1iaXclx0kwNNYkZiaCBD-704rjw47M8MF3gnh-4XeYJrp5EjIAZlz0jvc'
    // const tk = Cookies.get('token')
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