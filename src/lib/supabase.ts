import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type UserRole = 'super_admin' | 'gestor' | 'entregador'
export type ApprovalStatus = 'pendente' | 'aprovado' | 'recusado'

export interface Profile {
  id: string
  email: string
  nome_completo: string
  telefone?: string
  cpf?: string
  role: UserRole
  status: ApprovalStatus
  device_id?: string
  foto_url?: string
  aprovado_por?: string
  aprovado_em?: string
  criado_em: string
  atualizado_em: string
}

export interface Rota {
  id: string
  nome: string
  descricao?: string
  criado_por: string
  criado_em: string
  atualizado_em: string
}

export interface Entrega {
  id: string
  rota_id?: string
  entregador_id?: string
  endereco_origem: string
  endereco_destino: string
  lat_origem?: number
  lng_origem?: number
  lat_destino?: number
  lng_destino?: number
  status: string
  observacoes?: string
  criado_em: string
  atualizado_em: string
}

export interface Localizacao {
  id: string
  entregador_id: string
  latitude: number
  longitude: number
  timestamp: string
}
