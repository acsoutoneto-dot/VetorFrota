// "Ler comprovantes com IA": a pessoa escolhe várias fotos (ou o PDF inteiro), a IA lê, e cada
// comprovante vira uma ficha para conferir. Só entra no período o que for marcado e lançado —
// e entra como "a conferir". Gasto que já está lançado recebe só a foto, sem duplicar.

import { useRef, useState } from 'react'
import { AlertTriangle, ScanLine } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { supabase } from '@/lib/supabase/client'
import { mensagemErroSupabase } from '@/hooks/use-periodos'
import { descartarComprovante, enviarComprovante } from '@/lib/comprovantes'
import { acharRepetido, lerComprovante, type DocumentoLido, type TipoLido } from '@/lib/leitura-ia'
import { abrirZip } from '@/lib/zip'
import type { PeriodoViagens } from '@/types'

type TipoLanc = Exclude<TipoLido, 'outro'>
type Existente = {
  id: string
  data: string
  situacao: string
  foto_comprovante?: string
  valor_total?: number
  valor?: number
  valor_total_produto?: number
}

const TABELA: Record<TipoLanc, string> = {
  diesel: 'abastecimento_diesel',
  arla: 'abastecimento_arla',
  despesa: 'despesa_viagem',
  adiantamento: 'adiantamento',
  viagem: 'viagem_carga',
}
const ROTULO: Record<TipoLido, string> = {
  diesel: 'Diesel',
  arla: 'ARLA',
  despesa: 'Despesa',
  adiantamento: 'Adiantamento',
  viagem: 'Nota da carga',
  outro: 'Não lançar',
}
const CATEGORIAS = [
  'Estacionamento',
  'Pedágio',
  'Borracharia',
  'Pesagem',
  'Alimentação',
  'Lavagem',
  'Manutenção',
  'Documentos e taxas',
  'Multa',
  'Outros',
]

interface Campo {
  id: string
  rotulo: string
  tipo?: 'number' | 'date'
  livre?: boolean
}
const ABASTECIMENTO: Campo[] = [
  { id: 'posto_nome', rotulo: 'Posto / cidade' },
  { id: 'litros', rotulo: 'Litros', tipo: 'number' },
  { id: 'preco_litro', rotulo: 'Preço por litro', tipo: 'number' },
]
const CAMPOS: Record<TipoLanc, Campo[]> = {
  diesel: [...ABASTECIMENTO, { id: 'km', rotulo: 'KM do odômetro', tipo: 'number' }],
  arla: [...ABASTECIMENTO, { id: 'km', rotulo: 'KM (opcional)', tipo: 'number', livre: true }],
  despesa: [{ id: 'descricao', rotulo: 'Descrição' }],
  adiantamento: [],
  viagem: [
    { id: 'numero_nf', rotulo: 'Número da nota' },
    { id: 'produto', rotulo: 'Produto' },
    { id: 'empresa_remetente', rotulo: 'Remetente' },
    { id: 'empresa_destinataria', rotulo: 'Destinatária' },
    { id: 'quantidade', rotulo: 'Quantidade', tipo: 'number' },
    { id: 'unidade', rotulo: 'Unidade' },
    { id: 'valor_unitario', rotulo: 'Valor unitário', tipo: 'number' },
  ],
}

interface Ficha {
  chave: string
  arquivo: File
  pagina: number | null
  tipo: TipoLido
  marcada: boolean
  duvidas: string[]
  chaveNfe: string | null
  v: Record<string, string>
  erro?: string
  /** A pessoa disse que é outro gasto, apesar do valor igual. */
  forcarNovo?: boolean
}

const paraFicha = (d: DocumentoLido, arquivo: File, n: number): Ficha => {
  const v: Record<string, string> = { pago_por: 'empresa', tanque_cheio: 'false' }
  for (const [k, x] of Object.entries(d)) {
    if (typeof x === 'string' || typeof x === 'number') v[k] = String(x)
  }
  if (!v.unidade) v.unidade = 'L'
  return {
    chave: `${arquivo.name}-${n}-${crypto.randomUUID()}`,
    arquivo,
    pagina: d.pagina,
    tipo: d.tipo,
    marcada: d.tipo !== 'outro' && d.duvidas.length === 0,
    duvidas: d.duvidas,
    chaveNfe: d.chave_acesso_nfe,
    v,
  }
}

const faltando = (f: Ficha): string[] => {
  if (f.tipo === 'outro') return []
  const falta = CAMPOS[f.tipo].filter((c) => !c.livre && !f.v[c.id]?.trim()).map((c) => c.rotulo)
  if (!f.v.data) falta.unshift('Data')
  if (!(Number(f.v.valor_total) > 0)) falta.push('Valor total')
  if (f.tipo === 'despesa' && !f.v.categoria) falta.push('Categoria')
  return falta
}

export function LeituraIA({
  periodo,
  nomeUsuario,
  jaLancados,
  aoLancar,
}: {
  periodo: PeriodoViagens
  nomeUsuario: string
  jaLancados: Record<TipoLanc, Existente[]>
  aoLancar: () => void | Promise<void>
}) {
  const entrada = useRef<HTMLInputElement>(null)
  const [aberto, setAberto] = useState(false)
  const [andamento, setAndamento] = useState<string | null>(null)
  const [fichas, setFichas] = useState<Ficha[]>([])
  const [naoLidos, setNaoLidos] = useState<string[]>([])

  const mudar = (chave: string, novo: Partial<Ficha>) =>
    setFichas((l) => l.map((f) => (f.chave === chave ? { ...f, ...novo } : f)))
  const mudarCampo = (f: Ficha, id: string, valor: string) =>
    mudar(f.chave, { v: { ...f.v, [id]: valor }, erro: undefined })

  const repetido = (f: Ficha) =>
    f.tipo === 'outro' || f.forcarNovo
      ? undefined
      : acharRepetido(
          Number(f.v.valor_total),
          f.v.data ?? '',
          jaLancados[f.tipo]
            .filter((e) => e.situacao !== 'cancelado')
            .map((e) => ({
              id: e.id,
              data: e.data,
              valor: e.valor_total ?? e.valor ?? e.valor_total_produto ?? 0,
              temFoto: Boolean(e.foto_comprovante),
            })),
        )

  const ler = async (escolhidos: File[]) => {
    if (escolhidos.length === 0) return
    setAberto(true)
    setNaoLidos([])
    const falhas: string[] = []
    try {
      const arquivos: File[] = []
      for (const f of escolhidos) {
        if (/\.zip$/i.test(f.name)) arquivos.push(...(await abrirZip(f)))
        else arquivos.push(f)
      }
      for (const [i, arquivo] of arquivos.entries()) {
        setAndamento(`Lendo ${i + 1} de ${arquivos.length}…`)
        const res = await lerComprovante(arquivo, periodo.empresa_id)
        if (res.ok === false) {
          falhas.push(`${arquivo.name}: ${res.erro}`)
          setNaoLidos([...falhas])
          if (res.semChave) break
          continue
        }
        if (res.documentos.length === 0) falhas.push(`${arquivo.name}: nenhum comprovante encontrado.`)
        setFichas((l) => [...l, ...res.documentos.map((d, n) => paraFicha(d, arquivo, n))])
      }
    } catch {
      falhas.push('Não consegui abrir o arquivo .zip.')
    } finally {
      setNaoLidos(falhas)
      setAndamento(null)
    }
  }

  const marcadas = fichas.filter((f) => f.marcada && f.tipo !== 'outro')

  const lancar = async () => {
    let feitos = 0
    let erros = 0
    const usados = new Set<string>()
    for (const [i, f] of marcadas.entries()) {
      setAndamento(`Lançando ${i + 1} de ${marcadas.length}…`)
      const tipo = f.tipo as TipoLanc
      const falha = (erro: string) => {
        erros++
        mudar(f.chave, { erro })
      }
      const existente = repetido(f)
      if (!existente && faltando(f).length > 0) {
        falha(`Falta preencher: ${faltando(f).join(', ')}.`)
        continue
      }
      if (existente && (existente.temFoto || usados.has(existente.id))) {
        falha('Este gasto já está lançado com comprovante. Se for outro, marque "É outro gasto".')
        continue
      }
      const envio = await enviarComprovante(f.arquivo, periodo.empresa_id, periodo.id)
      if (envio.ok === false) {
        falha(envio.erro)
        continue
      }
      const tabela = supabase.from(TABELA[tipo] as 'abastecimento_diesel')
      let erro: unknown = null
      if (existente) {
        const r = await tabela
          .update({ foto_comprovante: envio.caminho })
          .eq('id', existente.id)
          .select('id')
        erro = r.error ?? (r.data?.length ? null : { message: 'O lançamento não foi encontrado.' })
      } else {
        const n = (id: string) => Number(f.v[id]) || 0
        const abastecimento = {
          posto_nome: f.v.posto_nome,
          litros: n('litros'),
          preco_litro: n('preco_litro'),
          valor_total: n('valor_total'),
          km: f.v.km ? Math.round(n('km')) : null,
          pago_por: f.v.pago_por,
          cavalo_placa: periodo.cavalo_placa,
          chave_acesso_nfe: f.chaveNfe,
        }
        const dados: Record<TipoLanc, Record<string, unknown>> = {
          diesel: { ...abastecimento, tanque_cheio: f.v.tanque_cheio === 'true' },
          arla: abastecimento,
          despesa: {
            categoria: f.v.categoria,
            descricao: f.v.descricao,
            valor: n('valor_total'),
            cavalo_placa: periodo.cavalo_placa,
            chave_acesso_nfe: f.chaveNfe,
          },
          adiantamento: { tipo: 'pix', valor: n('valor_total') },
          viagem: {
            numero_nf: f.v.numero_nf,
            produto: f.v.produto,
            empresa_remetente: f.v.empresa_remetente,
            empresa_destinataria: f.v.empresa_destinataria,
            quantidade: n('quantidade'),
            unidade: f.v.unidade || 'L',
            valor_unitario: n('valor_unitario'),
            valor_total_produto: n('valor_total'),
            chave_acesso_nfe: f.chaveNfe,
          },
        }
        const r = await tabela.insert({
          empresa_id: periodo.empresa_id,
          periodo_id: periodo.id,
          criado_por: nomeUsuario,
          origem: 'lido_de_foto_pela_ia',
          situacao: 'a_conferir',
          data: f.v.data,
          foto_comprovante: envio.caminho,
          ...dados[tipo],
        } as never)
        erro = r.error
      }
      if (erro) {
        await descartarComprovante(envio.caminho)
        falha(mensagemErroSupabase(erro, 'Não consegui lançar.'))
        continue
      }
      if (existente) usados.add(existente.id)
      feitos++
      setFichas((l) => l.filter((x) => x.chave !== f.chave))
    }
    setAndamento(null)
    if (feitos > 0) {
      toast.success(
        `${feitos} comprovante${feitos > 1 ? 's' : ''} no período. Confira na tela Conferência.`,
      )
      if (erros === 0 && fichas.length === feitos) setAberto(false)
      await aoLancar()
    }
    if (erros > 0) toast.warning(`${erros} não entrou: veja o aviso na ficha.`)
  }

  return (
    <>
      <input
        ref={entrada}
        type="file"
        multiple
        accept="image/*,application/pdf,.zip"
        className="hidden"
        aria-label="Comprovantes para a IA ler"
        onChange={(e) => {
          ler(Array.from(e.target.files ?? []))
          e.target.value = ''
        }}
      />
      <Button
        size="sm"
        variant="outline"
        className="text-xs border-slate-300 font-semibold"
        disabled={andamento !== null}
        onClick={() => (fichas.length > 0 ? setAberto(true) : entrada.current?.click())}
      >
        <ScanLine className="w-3.5 h-3.5 mr-1.5" />
        {fichas.length > 0 ? `Continuar leitura (${fichas.length})` : 'Ler comprovantes com IA'}
      </Button>

      <Dialog open={aberto} onOpenChange={(o) => andamento === null && setAberto(o)}>
        <DialogContent className="max-w-2xl max-h-[88vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">Comprovantes lidos</DialogTitle>
            <DialogDescription className="text-xs">
              Compare com o papel e corrija o que estiver errado. Só entram os marcados, e ainda
              passam pela Conferência.
            </DialogDescription>
          </DialogHeader>

          {naoLidos.length > 0 && (
            <ul role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 space-y-1">
              {naoLidos.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          )}

          <div className="space-y-3">
            {fichas.map((f) => {
              const rep = repetido(f)
              const falta = f.marcada && !rep ? faltando(f) : []
              const campos: Campo[] =
                f.tipo === 'outro'
                  ? []
                  : [
                      { id: 'data', rotulo: 'Data', tipo: 'date' },
                      { id: 'valor_total', rotulo: 'Valor total (R$)', tipo: 'number' },
                      ...(rep ? [] : CAMPOS[f.tipo]),
                    ]
              return (
                <section key={f.chave} className="rounded-xl border border-slate-200 p-3 space-y-3" aria-label={`Comprovante ${f.arquivo.name}`}>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold">
                      <input
                        type="checkbox"
                        className="h-5 w-5"
                        checked={f.marcada && f.tipo !== 'outro'}
                        disabled={f.tipo === 'outro'}
                        onChange={(e) => mudar(f.chave, { marcada: e.target.checked })}
                      />
                      Lançar
                    </label>
                    <select
                      aria-label="Tipo do comprovante"
                      value={f.tipo}
                      onChange={(e) =>
                        mudar(f.chave, { tipo: e.target.value as TipoLido, erro: undefined })
                      }
                      className="h-11 rounded-md border border-slate-300 bg-white px-2 text-sm"
                    >
                      {Object.entries(ROTULO).map(([k, r]) => (
                        <option key={k} value={k}>
                          {r}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="min-h-[44px] max-w-full truncate text-xs font-semibold underline text-slate-700"
                      onClick={() => {
                        const url = URL.createObjectURL(f.arquivo)
                        window.open(f.pagina && f.pagina > 1 ? `${url}#page=${f.pagina}` : url, '_blank')
                        setTimeout(() => URL.revokeObjectURL(url), 60_000)
                      }}
                    >
                      Ver {f.arquivo.name}
                      {f.pagina ? `, página ${f.pagina}` : ''}
                    </button>
                  </div>

                  {f.duvidas.length > 0 && (
                    <p className="flex gap-2 rounded-lg bg-amber-50 border border-amber-300 p-2 text-xs text-amber-900">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{f.duvidas.join(' ')}</span>
                    </p>
                  )}
                  {rep && (
                    <div className="rounded-lg bg-slate-100 p-2 text-xs text-slate-800 flex flex-wrap items-center gap-x-3">
                      <span>
                        {rep.temFoto
                          ? 'Este gasto já está lançado e já tem comprovante.'
                          : 'Este gasto já está lançado. Vou só anexar a foto, sem duplicar.'}
                      </span>
                      <button
                        type="button"
                        className="min-h-[44px] font-semibold underline"
                        onClick={() => mudar(f.chave, { forcarNovo: true, erro: undefined })}
                      >
                        É outro gasto
                      </button>
                    </div>
                  )}

                  {f.tipo !== 'outro' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {campos.map((c) => (
                        <label key={c.id} className="text-xs font-medium text-slate-700 space-y-1">
                          <span>{c.rotulo}</span>
                          <Input
                            type={c.tipo ?? 'text'}
                            step={c.tipo === 'number' ? 'any' : undefined}
                            value={f.v[c.id] ?? ''}
                            onChange={(e) => mudarCampo(f, c.id, e.target.value)}
                            className={`h-10 text-sm ${falta.includes(c.rotulo) ? 'border-amber-500' : ''}`}
                          />
                        </label>
                      ))}
                      {f.tipo === 'despesa' && !rep && (
                        <label className="text-xs font-medium text-slate-700 space-y-1">
                          <span>Categoria</span>
                          <select
                            value={f.v.categoria ?? ''}
                            onChange={(e) => mudarCampo(f, 'categoria', e.target.value)}
                            className="h-10 w-full rounded-md border border-slate-300 bg-white px-2 text-sm"
                          >
                            <option value="">Selecione…</option>
                            {CATEGORIAS.map((c) => (
                              <option key={c}>{c}</option>
                            ))}
                          </select>
                        </label>
                      )}
                      {(f.tipo === 'diesel' || f.tipo === 'arla') && !rep && (
                        <label className="text-xs font-medium text-slate-700 space-y-1">
                          <span>Quem pagou</span>
                          <select
                            value={f.v.pago_por}
                            onChange={(e) => mudarCampo(f, 'pago_por', e.target.value)}
                            className="h-10 w-full rounded-md border border-slate-300 bg-white px-2 text-sm"
                          >
                            <option value="empresa">Empresa</option>
                            <option value="motorista">Motorista (abate no acerto)</option>
                          </select>
                        </label>
                      )}
                      {f.tipo === 'diesel' && !rep && (
                        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 min-h-[44px]">
                          <input
                            type="checkbox"
                            className="h-5 w-5"
                            checked={f.v.tanque_cheio === 'true'}
                            onChange={(e) => mudarCampo(f, 'tanque_cheio', String(e.target.checked))}
                          />
                          Encheu o tanque
                        </label>
                      )}
                    </div>
                  )}
                  {(f.erro || falta.length > 0) && (
                    <p role="alert" className="text-xs font-semibold text-rose-700">
                      {f.erro ?? `Falta preencher: ${falta.join(', ')}.`}
                    </p>
                  )}
                </section>
              )
            })}
          </div>

          <div className="sticky -bottom-6 -mx-6 -mb-6 flex flex-wrap gap-2 border-t border-slate-200 bg-background px-6 py-3" aria-live="polite">
            <Button
              className="min-h-[44px] bg-slate-900 hover:bg-slate-800 text-white"
              disabled={andamento !== null || marcadas.length === 0}
              onClick={lancar}
            >
              {andamento ?? `Lançar ${marcadas.length} marcado${marcadas.length === 1 ? '' : 's'}`}
            </Button>
            <Button
              variant="outline"
              className="min-h-[44px]"
              disabled={andamento !== null}
              onClick={() => entrada.current?.click()}
            >
              Ler mais arquivos
            </Button>
            {fichas.length > 0 && (
              <Button
                variant="ghost"
                className="min-h-[44px]"
                disabled={andamento !== null}
                onClick={() => {
                  setFichas([])
                  setNaoLidos([])
                  setAberto(false)
                }}
              >
                Descartar leitura
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
