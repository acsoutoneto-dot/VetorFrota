// Cadastros e acessos: caminhões, motoristas, diárias e quem entra no sistema.
// Tudo lê e grava no banco. Nada é apagado: caminhão e motorista ficam inativos.

import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase/client'
import { usePapel } from '@/hooks/use-papel'
import { carregarEmpresaAtiva, mensagemErroSupabase } from '@/hooks/use-periodos'
import { PageTitulo, Cartao, Acao } from '@/components/ui/vetorfrota'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CORES } from '@/lib/visual'
import type { Database } from '@/lib/supabase/types'

type StatusVeiculo = Database['public']['Enums']['status_veiculo']
interface Veiculo {
  id: string
  placa: string
  tipo: 'cavalo' | 'reboque'
  status: StatusVeiculo
  capacidade_tanques_litros: number | null
  media_referencia_kml: number | null
}
interface Motorista {
  id: string
  codigo: string
  apelido: string | null
  ativo: boolean
  nome: string
  telefone: string
  temContato: boolean
}
interface Diaria {
  id: string
  nome: string
  valor: number
  ativo: boolean
}
interface Usuario {
  id: string
  nome: string
  email: string
  acesso: string
  perfil: string
  ativo: boolean
}

// O maior conjunto de tanques de um cavalo fica perto de 1.500 L. Acima disso, é a
// capacidade da carga que veio parar no campo errado.
const TANQUE_MAX = 2000
const ROTULO_PERFIL: Record<string, string> = {
  gestor: 'Gestor',
  conferente: 'Conferente',
  motorista: 'Motorista',
  equipe_vetorfrota: 'Equipe VetorFrota',
}
const SELECT = 'h-11 w-full rounded-md border bg-white px-2 text-sm'
const numero = (t: string): number | null => {
  const n = Number(t.replace(',', '.'))
  return t.trim() && Number.isFinite(n) ? n : null
}

function Campo({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1 text-sm font-medium">
      <span>{rotulo}</span>
      {children}
    </label>
  )
}

function LinhaVeiculo({ v, aoSalvar }: { v: Veiculo; aoSalvar: () => Promise<void> }) {
  const inicial = v.capacidade_tanques_litros
  const [tanque, setTanque] = useState(inicial && inicial <= TANQUE_MAX ? String(inicial) : '')
  const [media, setMedia] = useState(v.media_referencia_kml ? String(v.media_referencia_kml) : '')
  const [status, setStatus] = useState(v.status)
  const [salvando, setSalvando] = useState(false)
  const [mudou, setMudou] = useState(false)

  const salvar = async () => {
    const t = numero(tanque)
    const m = numero(media)
    if (t !== null && (t < 100 || t > TANQUE_MAX)) {
      toast.error(`O tanque de diesel fica entre 100 e ${TANQUE_MAX} litros. Não é a capacidade da carga.`)
      return
    }
    if (m !== null && (m < 0.8 || m > 6)) {
      toast.error('A média de referência fica entre 0,8 e 6 km/l.')
      return
    }
    setSalvando(true)
    const { data, error } = await supabase
      .from('caminhao')
      .update({
        capacidade_tanques_litros: t,
        media_referencia_kml: m,
        status,
        ativo: status !== 'vendido',
      })
      .eq('id', v.id)
      .select('id')
    setSalvando(false)
    if (error || !data?.length) {
      toast.error(mensagemErroSupabase(error, 'Não consegui salvar.'))
      return
    }
    toast.success(`${v.placa} salvo.`)
    setMudou(false)
    await aoSalvar()
  }

  return (
    <tr className="border-b last:border-0" style={{ borderColor: CORES.borda }}>
      <td className="px-4 py-2 font-semibold tabular-nums">{v.placa}</td>
      <td className="px-4 py-2">{v.tipo === 'cavalo' ? 'Cavalo' : 'Semirreboque'}</td>
      {v.tipo === 'cavalo' ? (
        <>
          <td className="px-4 py-2">
            <Input
              aria-label={`Tanque de diesel de ${v.placa}, em litros`}
              inputMode="decimal"
              placeholder="Ex.: 900"
              className="h-11 w-24"
              value={tanque}
              onChange={(e) => {
                setTanque(e.target.value)
                setMudou(true)
              }}
            />
          </td>
          <td className="px-4 py-2">
            <Input
              aria-label={`Média de referência de ${v.placa}, em km por litro`}
              inputMode="decimal"
              placeholder="Ex.: 2,2"
              className="h-11 w-24"
              value={media}
              onChange={(e) => {
                setMedia(e.target.value)
                setMudou(true)
              }}
            />
          </td>
        </>
      ) : (
        <td className="px-4 py-2" colSpan={2} />
      )}
      <td className="px-4 py-2">
        <select
          aria-label={`Situação de ${v.placa}`}
          className={SELECT}
          style={{ borderColor: CORES.borda }}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as StatusVeiculo)
            setMudou(true)
          }}
        >
          <option value="ativo">Rodando</option>
          <option value="parado">Parado</option>
          <option value="vendido">Vendido</option>
        </select>
      </td>
      <td className="px-4 py-2 text-right">
        <Acao variante="contorno" onClick={salvar} disabled={!mudou || salvando}>
          {salvando ? 'Salvando…' : 'Salvar'}
        </Acao>
      </td>
    </tr>
  )
}

function LinhaMotorista({
  m,
  empresaId,
  aoSalvar,
}: {
  m: Motorista
  empresaId: string
  aoSalvar: () => Promise<void>
}) {
  const [nome, setNome] = useState(m.nome)
  const [telefone, setTelefone] = useState(m.telefone)
  const [ativo, setAtivo] = useState(m.ativo)
  const [mudou, setMudou] = useState(false)
  const [salvando, setSalvando] = useState(false)

  const salvar = async () => {
    if (nome.trim().length < 2) {
      toast.error('Escreva o nome do motorista.')
      return
    }
    setSalvando(true)
    const contato = { nome: nome.trim(), telefone: telefone.trim() || null }
    const r1 = m.temContato
      ? await supabase.from('motorista_contato').update(contato).eq('motorista_id', m.id)
      : await supabase
          .from('motorista_contato')
          .insert({ ...contato, motorista_id: m.id, empresa_id: empresaId })
    const r2 = r1.error
      ? r1
      : await supabase
          .from('motorista')
          .update({ ativo, apelido: nomeCurto(nome) })
          .eq('id', m.id)
    setSalvando(false)
    if (r2.error) {
      toast.error(mensagemErroSupabase(r2.error, 'Não consegui salvar.'))
      return
    }
    toast.success(`${m.codigo} salvo.`)
    setMudou(false)
    await aoSalvar()
  }

  return (
    <tr className="border-b last:border-0" style={{ borderColor: CORES.borda }}>
      <td className="px-4 py-2 font-semibold tabular-nums">{m.codigo}</td>
      <td className="px-4 py-2">
        <Input
          aria-label={`Nome de ${m.codigo}`}
          className="h-11 min-w-48"
          value={nome}
          onChange={(e) => {
            setNome(e.target.value)
            setMudou(true)
          }}
        />
      </td>
      <td className="px-4 py-2">
        <Input
          aria-label={`WhatsApp de ${m.codigo}`}
          inputMode="tel"
          className="h-11 w-40"
          value={telefone}
          onChange={(e) => {
            setTelefone(e.target.value)
            setMudou(true)
          }}
        />
      </td>
      <td className="px-4 py-2">
        <label className="inline-flex min-h-[44px] items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="h-5 w-5"
            checked={ativo}
            onChange={(e) => {
              setAtivo(e.target.checked)
              setMudou(true)
            }}
          />
          Ativo
        </label>
      </td>
      <td className="px-4 py-2 text-right">
        <Acao variante="contorno" onClick={salvar} disabled={!mudou || salvando}>
          {salvando ? 'Salvando…' : 'Salvar'}
        </Acao>
      </td>
    </tr>
  )
}

/** Primeiro e segundo nome, sem parar em "de", "da", "dos". */
function nomeCurto(nome: string): string {
  const p = nome.trim().split(/\s+/)
  const fim = /^(de|da|do|das|dos)$/i.test(p[1] ?? '') ? 3 : 2
  return p.slice(0, fim).join(' ')
}

function LinhaDiaria({ d, aoSalvar }: { d: Diaria; aoSalvar: () => Promise<void> }) {
  const [valor, setValor] = useState(String(d.valor))
  const [ativo, setAtivo] = useState(d.ativo)
  const mudou = numero(valor) !== d.valor || ativo !== d.ativo
  const salvar = async () => {
    const v = numero(valor)
    if (v === null || v < 0 || v > 2000) {
      toast.error('Confira o valor da diária.')
      return
    }
    const { error } = await supabase.from('diaria_tabela').update({ valor: v, ativo }).eq('id', d.id)
    if (error) {
      toast.error(mensagemErroSupabase(error, 'Não consegui salvar.'))
      return
    }
    toast.success('Diária salva. As já lançadas não mudam.')
    await aoSalvar()
  }
  return (
    <tr className="border-b last:border-0" style={{ borderColor: CORES.borda }}>
      <td className="px-4 py-2 font-medium">{d.nome}</td>
      <td className="px-4 py-2">
        <Input
          aria-label={`Valor da diária ${d.nome}`}
          inputMode="decimal"
          className="h-11 w-28"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
        />
      </td>
      <td className="px-4 py-2">
        <label className="inline-flex min-h-[44px] items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="h-5 w-5"
            checked={ativo}
            onChange={(e) => setAtivo(e.target.checked)}
          />
          Em uso
        </label>
      </td>
      <td className="px-4 py-2 text-right">
        <Acao variante="contorno" onClick={salvar} disabled={!mudou}>
          Salvar
        </Acao>
      </td>
    </tr>
  )
}

function Tabela({ colunas, children }: { colunas: string[]; children: React.ReactNode }) {
  return (
    <Cartao className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr
            className="border-b text-left"
            style={{ borderColor: CORES.borda, color: CORES.textoSecundario }}
          >
            {colunas.map((c) => (
              <th key={c} scope="col" className="px-4 py-3 font-medium">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </Cartao>
  )
}

export default function Cadastros() {
  const papel = usePapel()
  const [empresaId, setEmpresaId] = useState<string | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(false)
  const [veiculos, setVeiculos] = useState<Veiculo[]>([])
  const [motoristas, setMotoristas] = useState<Motorista[]>([])
  const [diarias, setDiarias] = useState<Diaria[]>([])
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [enviando, setEnviando] = useState(false)

  const [placa, setPlaca] = useState('')
  const [tipo, setTipo] = useState<'cavalo' | 'reboque'>('cavalo')
  const [motNome, setMotNome] = useState('')
  const [motTel, setMotTel] = useState('')
  const [diaNome, setDiaNome] = useState('')
  const [diaValor, setDiaValor] = useState('')
  const [novo, setNovo] = useState({ nome: '', email: '', perfil: 'conferente', senha: '' })
  const [trocaDe, setTrocaDe] = useState<string | null>(null)
  const [senhaTroca, setSenhaTroca] = useState('')
  const [minhaSenha, setMinhaSenha] = useState('')

  const podeAcessos = papel.perfil === 'gestor' || papel.ehEquipe

  const carregar = useCallback(async () => {
    try {
      const empresa = await carregarEmpresaAtiva(papel.empresaId)
      if (!empresa) throw new Error('sem empresa')
      setEmpresaId(empresa.id)
      const [cam, mot, con, dia, usu] = await Promise.all([
        supabase
          .from('caminhao')
          .select('id, placa, tipo, status, capacidade_tanques_litros, media_referencia_kml')
          .eq('empresa_id', empresa.id)
          .order('placa'),
        supabase
          .from('motorista')
          .select('id, codigo, apelido, ativo')
          .eq('empresa_id', empresa.id)
          .order('codigo'),
        supabase
          .from('motorista_contato')
          .select('motorista_id, nome, telefone')
          .eq('empresa_id', empresa.id),
        supabase.from('diaria_tabela').select('*').eq('empresa_id', empresa.id).order('valor'),
        supabase
          .from('usuario_app')
          .select('id, nome, email, acesso, perfil, ativo')
          .eq('empresa_id', empresa.id)
          .order('nome'),
      ])
      const falha = cam.error ?? mot.error ?? con.error ?? dia.error ?? usu.error
      if (falha) throw falha
      setVeiculos(
        ((cam.data ?? []) as Veiculo[])
          .map((v) => ({
            ...v,
            capacidade_tanques_litros:
              v.capacidade_tanques_litros === null ? null : Number(v.capacidade_tanques_litros),
            media_referencia_kml:
              v.media_referencia_kml === null ? null : Number(v.media_referencia_kml),
          }))
          .sort((a, b) => a.tipo.localeCompare(b.tipo) || a.placa.localeCompare(b.placa)),
      )
      const contatos = new Map((con.data ?? []).map((c) => [c.motorista_id, c]))
      setMotoristas(
        (mot.data ?? []).map((m) => ({
          ...m,
          nome: contatos.get(m.id)?.nome ?? m.apelido ?? '',
          telefone: contatos.get(m.id)?.telefone ?? '',
          temContato: contatos.has(m.id),
        })),
      )
      setDiarias((dia.data ?? []).map((d) => ({ ...d, valor: Number(d.valor) })))
      setUsuarios((usu.data ?? []) as Usuario[])
      setErro(false)
    } catch {
      setErro(true)
    } finally {
      setCarregando(false)
    }
  }, [papel.empresaId])

  useEffect(() => {
    if (!papel.carregando) carregar()
  }, [papel.carregando, carregar])

  const enviar = async (acao: () => Promise<string | null>) => {
    setEnviando(true)
    const falha = await acao()
    setEnviando(false)
    if (falha) toast.error(falha)
  }

  const criarVeiculo = () =>
    enviar(async () => {
      const p = placa.toUpperCase().replace(/[^A-Z0-9]/g, '')
      if (!/^[A-Z]{3}\d[A-Z0-9]\d{2}$/.test(p)) return 'Placa inválida. Exemplo: ABC1D23.'
      const { error } = await supabase.from('caminhao').insert({
        empresa_id: empresaId!,
        placa: p,
        apelido: p,
        tipo,
        montadora: 'Não informado',
        modelo: 'Não informado',
        ano: 1970,
      })
      if (error) return error.code === '23505' ? 'Essa placa já está cadastrada.' : 'Não consegui salvar.'
      toast.success(`${p} cadastrado.`)
      setPlaca('')
      await carregar()
      return null
    })

  const criarMotorista = () =>
    enviar(async () => {
      if (motNome.trim().length < 2) return 'Escreva o nome do motorista.'
      const maior = Math.max(0, ...motoristas.map((m) => Number(m.codigo.replace(/\D/g, '')) || 0))
      const codigo = `M${String(maior + 1).padStart(2, '0')}`
      const id = crypto.randomUUID()
      const { error } = await supabase
        .from('motorista')
        .insert({ id, empresa_id: empresaId!, codigo, apelido: nomeCurto(motNome) })
      if (error) return 'Não consegui cadastrar o motorista. Tente de novo.'
      const { error: e2 } = await supabase.from('motorista_contato').insert({
        motorista_id: id,
        empresa_id: empresaId!,
        nome: motNome.trim(),
        telefone: motTel.trim() || null,
      })
      setMotNome('')
      setMotTel('')
      await carregar()
      if (e2) return `${codigo} foi cadastrado, mas o telefone não. Salve de novo na linha dele.`
      toast.success(`${codigo} cadastrado.`)
      return null
    })

  const criarDiaria = () =>
    enviar(async () => {
      const v = numero(diaValor)
      if (diaNome.trim().length < 2 || v === null || v < 0) return 'Preencha o nome e o valor.'
      const { error } = await supabase
        .from('diaria_tabela')
        .insert({ empresa_id: empresaId!, nome: diaNome.trim(), valor: v })
      if (error) return 'Não consegui salvar.'
      toast.success('Diária cadastrada.')
      setDiaNome('')
      setDiaValor('')
      await carregar()
      return null
    })

  const acesso = async (corpo: Record<string, unknown>): Promise<string | null> => {
    const { data, error } = await supabase.functions.invoke('gerir-usuario', { body: corpo })
    if (error || !data) return 'O servidor não respondeu. Tente de novo.'
    return data.ok ? null : String(data.erro ?? 'Não consegui concluir.')
  }

  const criarAcesso = () =>
    enviar(async () => {
      const falha = await acesso({ acao: 'criar', ...novo, empresa_id: empresaId })
      if (falha) return falha
      toast.success(`Acesso de ${novo.nome} criado. Passe o e-mail e a senha para a pessoa.`)
      setNovo({ nome: '', email: '', perfil: 'conferente', senha: '' })
      await carregar()
      return null
    })

  if (carregando) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-64 bg-black/5" />
        <Skeleton className="h-64 rounded-xl bg-black/5" />
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-16">
      <PageTitulo
        titulo="Cadastros e acessos"
        subtitulo="Caminhões, motoristas, diárias e quem entra no sistema"
      />
      {erro && (
        <div
          role="alert"
          className="rounded-xl border p-4 text-sm"
          style={{ borderColor: CORES.alerta, background: CORES.alertaFundo }}
        >
          Não foi possível carregar os cadastros. Recarregue a página.
        </div>
      )}

      <Tabs defaultValue="caminhoes" className="space-y-4">
        <TabsList className="h-auto flex-wrap justify-start">
          {[
            ['caminhoes', 'Caminhões'],
            ['motoristas', 'Motoristas'],
            ['diarias', 'Diárias'],
            ['acessos', 'Acessos'],
          ].map(([v, r]) => (
            <TabsTrigger key={v} value={v} className="min-h-[44px]">
              {r}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="caminhoes" className="space-y-4">
          <p className="text-sm" style={{ color: CORES.textoSecundario }}>
            Com o tamanho do tanque, o sistema avisa quando um cupom tem mais litros do que cabe. Com
            a média de referência, avisa quando o caminhão gasta acima do normal.
          </p>
          <Cartao className="p-4">
            <form
              className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
              onSubmit={(e) => {
                e.preventDefault()
                criarVeiculo()
              }}
            >
              <Campo rotulo="Placa nova">
                <Input className="h-11" value={placa} onChange={(e) => setPlaca(e.target.value)} />
              </Campo>
              <Campo rotulo="Tipo">
                <select
                  className={SELECT}
                  style={{ borderColor: CORES.borda }}
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as 'cavalo' | 'reboque')}
                >
                  <option value="cavalo">Cavalo</option>
                  <option value="reboque">Semirreboque</option>
                </select>
              </Campo>
              <Acao tipo="submit" disabled={enviando}>
                Cadastrar
              </Acao>
            </form>
          </Cartao>
          <Tabela colunas={['Placa', 'Tipo', 'Tanque de diesel (L)', 'Média de ref. (km/l)', 'Situação', '']}>
            {veiculos.map((v) => (
              <LinhaVeiculo key={v.id} v={v} aoSalvar={carregar} />
            ))}
          </Tabela>
        </TabsContent>

        <TabsContent value="motoristas" className="space-y-4">
          <Cartao className="p-4">
            <form
              className="grid gap-3 sm:grid-cols-[2fr_1fr_auto] sm:items-end"
              onSubmit={(e) => {
                e.preventDefault()
                criarMotorista()
              }}
            >
              <Campo rotulo="Nome completo do motorista novo">
                <Input className="h-11" value={motNome} onChange={(e) => setMotNome(e.target.value)} />
              </Campo>
              <Campo rotulo="WhatsApp (com DDD)">
                <Input
                  className="h-11"
                  inputMode="tel"
                  value={motTel}
                  onChange={(e) => setMotTel(e.target.value)}
                />
              </Campo>
              <Acao tipo="submit" disabled={enviando}>
                Cadastrar
              </Acao>
            </form>
          </Cartao>
          <Tabela colunas={['Código', 'Nome', 'WhatsApp', 'Situação', '']}>
            {motoristas.map((m) => (
              <LinhaMotorista key={m.id} m={m} empresaId={empresaId!} aoSalvar={carregar} />
            ))}
          </Tabela>
        </TabsContent>

        <TabsContent value="diarias" className="space-y-4">
          <Cartao className="p-4">
            <form
              className="grid gap-3 sm:grid-cols-[2fr_1fr_auto] sm:items-end"
              onSubmit={(e) => {
                e.preventDefault()
                criarDiaria()
              }}
            >
              <Campo rotulo="Nome da diária nova">
                <Input className="h-11" value={diaNome} onChange={(e) => setDiaNome(e.target.value)} />
              </Campo>
              <Campo rotulo="Valor (R$)">
                <Input
                  className="h-11"
                  inputMode="decimal"
                  value={diaValor}
                  onChange={(e) => setDiaValor(e.target.value)}
                />
              </Campo>
              <Acao tipo="submit" disabled={enviando}>
                Cadastrar
              </Acao>
            </form>
          </Cartao>
          <Tabela colunas={['Diária', 'Valor (R$)', 'Situação', '']}>
            {diarias.map((d) => (
              <LinhaDiaria key={d.id} d={d} aoSalvar={carregar} />
            ))}
          </Tabela>
        </TabsContent>

        <TabsContent value="acessos" className="space-y-4">
          {podeAcessos && (
            <>
              <Cartao className="p-4">
                <h2 className="mb-3 text-base font-bold">Criar acesso</h2>
                <form
                  className="grid gap-3 sm:grid-cols-2"
                  autoComplete="off"
                  onSubmit={(e) => {
                    e.preventDefault()
                    criarAcesso()
                  }}
                >
                  <Campo rotulo="Nome">
                    <Input
                      className="h-11"
                      value={novo.nome}
                      onChange={(e) => setNovo({ ...novo, nome: e.target.value })}
                    />
                  </Campo>
                  <Campo rotulo="E-mail">
                    <Input
                      className="h-11"
                      type="email"
                      autoComplete="off"
                      value={novo.email}
                      onChange={(e) => setNovo({ ...novo, email: e.target.value })}
                    />
                  </Campo>
                  <Campo rotulo="Tipo de acesso">
                    <select
                      className={SELECT}
                      style={{ borderColor: CORES.borda }}
                      value={novo.perfil}
                      onChange={(e) => setNovo({ ...novo, perfil: e.target.value })}
                    >
                      <option value="conferente">Conferente (lança e confere)</option>
                      <option value="gestor">Gestor (também reabre período e cria acessos)</option>
                    </select>
                  </Campo>
                  <Campo rotulo="Senha inicial (8 ou mais caracteres)">
                    <Input
                      className="h-11"
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      value={novo.senha}
                      onChange={(e) => setNovo({ ...novo, senha: e.target.value })}
                    />
                  </Campo>
                  <Acao tipo="submit" disabled={enviando} className="sm:col-span-2">
                    {enviando ? 'Criando…' : 'Criar acesso'}
                  </Acao>
                </form>
              </Cartao>

              <Tabela colunas={['Nome', 'E-mail', 'Tipo', 'Situação', '']}>
                {usuarios.map((u) => (
                  <tr key={u.id} className="border-b last:border-0" style={{ borderColor: CORES.borda }}>
                    <td className="px-4 py-2 font-medium">{u.nome}</td>
                    <td className="px-4 py-2">{u.email}</td>
                    <td className="px-4 py-2">{ROTULO_PERFIL[u.perfil] ?? u.perfil}</td>
                    <td className="px-4 py-2">{u.ativo ? 'Ativo' : 'Desativado'}</td>
                    <td className="px-4 py-2 text-right">
                      {u.perfil === 'conferente' && (
                        <div className="flex flex-wrap justify-end gap-2">
                          {trocaDe === u.id ? (
                            <form
                              className="flex gap-2"
                              onSubmit={(e) => {
                                e.preventDefault()
                                enviar(async () => {
                                  const f = await acesso({
                                    acao: 'nova_senha',
                                    usuario_id: u.id,
                                    senha: senhaTroca,
                                  })
                                  if (f) return f
                                  toast.success(`Senha de ${u.nome} trocada.`)
                                  setTrocaDe(null)
                                  setSenhaTroca('')
                                  return null
                                })
                              }}
                            >
                              <Input
                                aria-label={`Senha nova de ${u.nome}`}
                                type="password"
                                autoComplete="new-password"
                                minLength={8}
                                className="h-11 w-40"
                                value={senhaTroca}
                                onChange={(e) => setSenhaTroca(e.target.value)}
                              />
                              <Acao tipo="submit" disabled={enviando}>
                                Salvar
                              </Acao>
                            </form>
                          ) : (
                            <Acao
                              variante="contorno"
                              onClick={() => {
                                setSenhaTroca('')
                                setTrocaDe(u.id)
                              }}
                            >
                              Trocar senha
                            </Acao>
                          )}
                          <Acao
                            variante="fantasma"
                            disabled={enviando}
                            onClick={() =>
                              enviar(async () => {
                                const f = await acesso({
                                  acao: u.ativo ? 'desativar' : 'ativar',
                                  usuario_id: u.id,
                                })
                                if (f) return f
                                toast.success(u.ativo ? 'Acesso desativado.' : 'Acesso reativado.')
                                await carregar()
                                return null
                              })
                            }
                          >
                            {u.ativo ? 'Desativar' : 'Reativar'}
                          </Acao>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </Tabela>
            </>
          )}

          <Cartao className="p-4">
            <h2 className="mb-3 text-base font-bold">Trocar a minha senha</h2>
            <form
              className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end"
              onSubmit={(e) => {
                e.preventDefault()
                enviar(async () => {
                  if (minhaSenha.length < 8) return 'A senha precisa ter pelo menos 8 caracteres.'
                  const { error } = await supabase.auth.updateUser({ password: minhaSenha })
                  if (error) return 'Não consegui trocar. Saia, entre de novo e repita.'
                  toast.success('Senha trocada.')
                  setMinhaSenha('')
                  return null
                })
              }}
            >
              <Campo rotulo="Senha nova (8 ou mais caracteres)">
                <Input
                  className="h-11"
                  type="password"
                  autoComplete="new-password"
                  value={minhaSenha}
                  onChange={(e) => setMinhaSenha(e.target.value)}
                />
              </Campo>
              <Acao tipo="submit" variante="contorno" disabled={enviando}>
                Trocar senha
              </Acao>
            </form>
          </Cartao>
        </TabsContent>
      </Tabs>
    </div>
  )
}
