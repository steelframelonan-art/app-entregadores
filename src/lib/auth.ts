import { supabase } from './supabase'
import type { UserRole, ApprovalStatus } from './supabase'

export async function signUp(email: string, password: string, userData: {
  nome_completo: string
  telefone?: string
  cpf?: string
}) {
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
  })

  if (authError) throw authError

  if (authData.user) {
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: authData.user.id,
        email,
        nome_completo: userData.nome_completo,
        telefone: userData.telefone,
        cpf: userData.cpf,
        role: 'entregador',
        status: 'pendente',
      })

    if (profileError) throw profileError
  }

  return authData
}

export async function signIn(email: string, password: string, deviceId: string) {
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (authError) throw authError

  if (authData.user) {
    // Verificar se o usuário está aprovado
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authData.user.id)
      .single()

    if (profileError) throw profileError

    if (profile.status !== 'aprovado') {
      await supabase.auth.signOut()
      throw new Error('Sua conta ainda não foi aprovada por um gestor.')
    }

    // Verificar controle de dispositivo único
    if (profile.device_id && profile.device_id !== deviceId) {
      await supabase.auth.signOut()
      throw new Error('Esta conta já está vinculada a outro dispositivo.')
    }

    // Atualizar device_id se for o primeiro login
    if (!profile.device_id) {
      await supabase
        .from('profiles')
        .update({ device_id: deviceId })
        .eq('id', authData.user.id)
    }
  }

  return authData
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return profile
}

export async function approveUser(userId: string, approverId: string) {
  const { error } = await supabase
    .from('profiles')
    .update({
      status: 'aprovado',
      aprovado_por: approverId,
      aprovado_em: new Date().toISOString(),
    })
    .eq('id', userId)

  if (error) throw error
}

export async function rejectUser(userId: string) {
  const { error } = await supabase
    .from('profiles')
    .update({ status: 'recusado' })
    .eq('id', userId)

  if (error) throw error
}

export async function getPendingUsers() {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('status', 'pendente')
    .order('criado_em', { ascending: false })

  if (error) throw error
  return data
}

export async function getApprovedDeliverers() {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('role', 'entregador')
    .eq('status', 'aprovado')
    .order('nome_completo', { ascending: true })

  if (error) throw error
  return data
}

export async function updateLocation(entregadorId: string, latitude: number, longitude: number) {
  const { error } = await supabase
    .from('localizacoes')
    .insert({
      entregador_id: entregadorId,
      latitude,
      longitude,
    })

  if (error) throw error
}

export async function getDeliverersLocations() {
  const { data, error } = await supabase
    .from('localizacoes')
    .select(`
      *,
      profiles:entregador_id (
        nome_completo,
        telefone
      )
    `)
    .order('timestamp', { ascending: false })

  if (error) throw error
  
  // Pegar apenas a localização mais recente de cada entregador
  const latestLocations = data?.reduce((acc: any[], curr) => {
    if (!acc.find(item => item.entregador_id === curr.entregador_id)) {
      acc.push(curr)
    }
    return acc
  }, [])

  return latestLocations
}
