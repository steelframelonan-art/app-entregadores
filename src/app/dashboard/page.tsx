'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getCurrentUser, signOut, getPendingUsers, approveUser, rejectUser, getApprovedDeliverers, getDeliverersLocations } from '@/lib/auth'
import type { Profile } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Truck, Users, MapPin, LogOut, CheckCircle, XCircle, Clock, Package } from 'lucide-react'

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<Profile | null>(null)
  const [pendingUsers, setPendingUsers] = useState<Profile[]>([])
  const [deliverers, setDeliverers] = useState<Profile[]>([])
  const [locations, setLocations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const currentUser = await getCurrentUser()
      if (!currentUser) {
        router.push('/login')
        return
      }
      setUser(currentUser)

      // Carregar dados específicos por role
      if (currentUser.role === 'gestor' || currentUser.role === 'super_admin') {
        const pending = await getPendingUsers()
        setPendingUsers(pending)
        
        const approved = await getApprovedDeliverers()
        setDeliverers(approved)

        const locs = await getDeliverersLocations()
        setLocations(locs)
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (userId: string) => {
    if (!user) return
    try {
      await approveUser(userId, user.id)
      await loadData()
    } catch (error) {
      console.error('Erro ao aprovar:', error)
    }
  }

  const handleReject = async (userId: string) => {
    try {
      await rejectUser(userId)
      await loadData()
    } catch (error) {
      console.error('Erro ao recusar:', error)
    }
  }

  const handleLogout = async () => {
    await signOut()
    router.push('/login')
    router.refresh()
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    )
  }

  if (!user) return null

  const getRoleBadge = (role: string) => {
    const badges = {
      super_admin: <Badge className="bg-purple-600">Super Admin</Badge>,
      gestor: <Badge className="bg-blue-600">Gestor</Badge>,
      entregador: <Badge className="bg-green-600">Entregador</Badge>,
    }
    return badges[role as keyof typeof badges]
  }

  const getStatusBadge = (status: string) => {
    const badges = {
      pendente: <Badge variant="outline" className="border-yellow-500 text-yellow-700">Pendente</Badge>,
      aprovado: <Badge variant="outline" className="border-green-500 text-green-700">Aprovado</Badge>,
      recusado: <Badge variant="outline" className="border-red-500 text-red-700">Recusado</Badge>,
    }
    return badges[status as keyof typeof badges]
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-blue-600 to-indigo-600 w-10 h-10 rounded-xl flex items-center justify-center">
                <Truck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">LogiTrack</h1>
                <p className="text-sm text-gray-500">Sistema de Gestão de Entregas</p>
              </div>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* User Info */}
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl">Bem-vindo, {user.nome_completo}!</CardTitle>
                <CardDescription className="text-base mt-1">{user.email}</CardDescription>
              </div>
              <div className="flex gap-2">
                {getRoleBadge(user.role)}
                {getStatusBadge(user.status)}
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Dashboard por Role */}
        {user.role === 'entregador' && (
          <div className="space-y-6">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  Minhas Entregas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Nenhuma entrega atribuída no momento.</p>
              </CardContent>
            </Card>
          </div>
        )}

        {(user.role === 'gestor' || user.role === 'super_admin') && (
          <div className="space-y-8">
            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Candidatos Pendentes</CardTitle>
                  <Clock className="h-4 w-4 text-yellow-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-yellow-600">{pendingUsers.length}</div>
                </CardContent>
              </Card>

              <Card className="shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Entregadores Ativos</CardTitle>
                  <Users className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600">{deliverers.length}</div>
                </CardContent>
              </Card>

              <Card className="shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Em Rota</CardTitle>
                  <MapPin className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-blue-600">{locations.length}</div>
                </CardContent>
              </Card>
            </div>

            {/* Candidatos Pendentes */}
            {pendingUsers.length > 0 && (
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Candidatos Aguardando Aprovação
                  </CardTitle>
                  <CardDescription>
                    Revise e aprove novos entregadores
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {pendingUsers.map((candidate) => (
                      <div key={candidate.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 border rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                        <div className="flex-1">
                          <h4 className="font-semibold text-lg">{candidate.nome_completo}</h4>
                          <p className="text-sm text-gray-600">{candidate.email}</p>
                          {candidate.telefone && (
                            <p className="text-sm text-gray-500">Tel: {candidate.telefone}</p>
                          )}
                          <p className="text-xs text-gray-400 mt-1">
                            Cadastrado em: {new Date(candidate.criado_em).toLocaleDateString('pt-BR')}
                          </p>
                        </div>
                        <div className="flex gap-2 w-full sm:w-auto">
                          <Button
                            onClick={() => handleApprove(candidate.id)}
                            className="flex-1 sm:flex-none bg-green-600 hover:bg-green-700 gap-2"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Aprovar
                          </Button>
                          <Button
                            onClick={() => handleReject(candidate.id)}
                            variant="destructive"
                            className="flex-1 sm:flex-none gap-2"
                          >
                            <XCircle className="w-4 h-4" />
                            Recusar
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Entregadores Ativos */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Entregadores Ativos
                </CardTitle>
                <CardDescription>
                  Lista de entregadores aprovados
                </CardDescription>
              </CardHeader>
              <CardContent>
                {deliverers.length === 0 ? (
                  <p className="text-gray-600">Nenhum entregador ativo no momento.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {deliverers.map((deliverer) => (
                      <div key={deliverer.id} className="p-4 border rounded-lg bg-white hover:shadow-md transition-shadow">
                        <h4 className="font-semibold">{deliverer.nome_completo}</h4>
                        <p className="text-sm text-gray-600">{deliverer.email}</p>
                        {deliverer.telefone && (
                          <p className="text-sm text-gray-500 mt-1">{deliverer.telefone}</p>
                        )}
                        <Badge className="mt-2 bg-green-100 text-green-800 border-green-300">
                          Ativo
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Mapa de Monitoramento */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Monitoramento em Tempo Real
                </CardTitle>
                <CardDescription>
                  Localização dos entregadores em rota
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-gray-100 rounded-lg p-8 text-center">
                  <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">
                    Mapa de monitoramento será exibido aqui
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    {locations.length} entregador(es) com localização ativa
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  )
}
