'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Truck } from 'lucide-react'

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    // Redirecionar para login
    router.push('/login')
  }, [router])

  return (
    <div className="flex flex-col items-center justify-center h-screen gap-4 bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="animate-pulse">
        <div className="bg-gradient-to-br from-blue-600 to-indigo-600 w-20 h-20 rounded-2xl flex items-center justify-center shadow-2xl">
          <Truck className="w-10 h-10 text-white" />
        </div>
      </div>
      <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
        LogiTrack
      </h1>
      <p className="text-xl text-gray-600">
        Carregando...
      </p>
    </div>
  )
}
