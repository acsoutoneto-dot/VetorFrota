// Cria e administra acessos. Só gestor (na própria empresa) ou a equipe VetorFrota.
// A senha é digitada na tela, vai direto ao Supabase Auth e não é gravada em lugar nenhum.
import { createClient } from 'jsr:@supabase/supabase-js@2'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const resp = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })
const erro = (m: string, status = 200) => resp({ ok: false, erro: m }, status)
const txt = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return erro('Método inválido.', 405)
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })
  const { data: sessao } = await admin.auth.getUser((req.headers.get('Authorization') ?? '').replace(/^Bearer /i, ''))
  if (!sessao?.user) return erro('Entre no sistema de novo.', 401)
  const { data: quem } = await admin.from('usuario_app').select('id, nome, acesso, perfil, empresa_id, ativo').eq('id', sessao.user.id).maybeSingle()
  const equipe = quem?.acesso === 'equipe'
  if (!quem?.ativo || !(equipe || quem.perfil === 'gestor')) return erro('Só o gestor pode mexer nos acessos.', 403)

  let c: Record<string, unknown>
  try { c = await req.json() } catch { return erro('Pedido inválido.', 400) }
  const senha = typeof c.senha === 'string' ? c.senha : ''
  const auditar = (empresa: string, alvo: string, campo: string, depois: string) =>
    admin.from('auditoria').insert({ empresa_id: empresa, usuario_id: quem.id, usuario_nome: quem.nome, tabela: 'usuario_app', registro_id: alvo, campo, valor_depois: depois })

  if (c.acao === 'criar') {
    const nome = txt(c.nome), email = txt(c.email).toLowerCase(), perfil = txt(c.perfil)
    const empresa = equipe ? txt(c.empresa_id) : quem.empresa_id
    if (!empresa) return erro('Empresa não identificada.')
    if (nome.length < 2) return erro('Escreva o nome da pessoa.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return erro('Confira o e-mail.')
    if (!['conferente', 'gestor'].includes(perfil)) return erro('Escolha o tipo de acesso.')
    if (senha.length < 8) return erro('A senha precisa ter pelo menos 8 caracteres.')
    const { data: novo, error } = await admin.auth.admin.createUser({ email, password: senha, email_confirm: true })
    if (error || !novo.user) {
      return erro(/already|exists/i.test(error?.message ?? '') ? 'Já existe um acesso com esse e-mail.'
        : /password/i.test(error?.message ?? '') ? 'Senha fraca ou muito comum. Escolha outra.' : 'Não consegui criar o acesso. Tente de novo.')
    }
    const { error: e2 } = await admin.from('usuario_app').insert({ id: novo.user.id, email, nome, acesso: 'cliente', perfil, empresa_id: empresa, ativo: true })
    if (e2) {
      await admin.auth.admin.deleteUser(novo.user.id)
      return erro('Não consegui criar o acesso. Tente de novo.')
    }
    await auditar(empresa, novo.user.id, 'acesso', `criado como ${perfil}`)
    return resp({ ok: true })
  }

  const { data: alvo } = await admin.from('usuario_app').select('id, acesso, perfil, empresa_id').eq('id', txt(c.usuario_id)).maybeSingle()
  if (!alvo || !alvo.empresa_id || alvo.acesso === 'equipe' || (!equipe && alvo.empresa_id !== quem.empresa_id)) return erro('Usuário não encontrado.')
  if (alvo.id === quem.id) return erro('Você não pode mudar o seu próprio acesso por aqui.')
  if (!equipe && alvo.perfil === 'gestor') return erro('O acesso de outro gestor só a equipe VetorFrota muda.')

  if (c.acao === 'nova_senha') {
    if (senha.length < 8) return erro('A senha precisa ter pelo menos 8 caracteres.')
    const { error } = await admin.auth.admin.updateUserById(alvo.id, { password: senha })
    if (error) return erro('Não consegui trocar a senha. Tente outra.')
    await auditar(alvo.empresa_id, alvo.id, 'senha', 'trocada pelo gestor')
    return resp({ ok: true })
  }
  if (c.acao === 'ativar' || c.acao === 'desativar') {
    const ativo = c.acao === 'ativar'
    const { error } = await admin.from('usuario_app').update({ ativo }).eq('id', alvo.id)
    if (error) return erro('Não consegui mudar o acesso. Tente de novo.')
    const { error: e2 } = await admin.auth.admin.updateUserById(alvo.id, { ban_duration: ativo ? 'none' : '876000h' })
    if (e2) return erro('O acesso mudou só em parte. Tente de novo.')
    await auditar(alvo.empresa_id, alvo.id, 'ativo', ativo ? 'reativado' : 'desativado')
    return resp({ ok: true })
  }
  return erro('Ação desconhecida.')
})
