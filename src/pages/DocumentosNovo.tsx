// Documentos e multas (Fase B): vencimentos ordenados do mais próximo ao mais distante,
// multas com prazo de indicação do condutor. Visual da seção 9 — grafite/oliva/fundo #F4F4F1,
// âmbar só para alerta, botões ≥44px, tabelas com scroll horizontal no celular.
// Upload de arquivo (PDF/foto) no bucket privado 'documentos-frota', com abertura pela linha.

import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase/client'
import type { Database } from '@/lib/supabase/types'
import { PageTitulo, Cartao, Acao } from '@/components/ui/vetorfrota'
import { CORES } from '@/lib/visual'
import { Skeleton } from '@/components/ui/skeleton'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from '@/hooks/use-toast'
import { usePapel } from '@/hooks/use-papel'
import { uploadArquivoDoc, abrirArquivoDoc } from '@/pages/DocumentosArquivo'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export type DocumentoLinha = {
  id: string
  tipo: Database['public']['Enums']['tipo_documento']
  numero: string | null
  vencimento: string | null
  status: Database['public']['Enums']['status_documento']
  arquivo: string | null
  caminhao_placa: string | null
  caminhao_apelido: string | null
  motorista_codigo: string | null
}

export type MultaLinha = {
  id: string
  infracao: string
  valor: number | null
  data_hora: string
  local: string | null
  prazo_indicacao: string | null
  status: Database['public']['Enums']['status_multa']
  arquivo: string | null
  caminhao_placa: string | null
  caminhao_apelido: string | null
}

function formatarData(iso: string | null): string {
  if (!iso) return '—'
  const [ano, mes, dia] = iso.slice(0, 10).split('-')
  return `${dia}/${mes}/${ano}`
}

function diasRestantes(iso: string | null): number | null {
  if (!iso) return null
  const hoje = new Date()
  hoje.setHours(0, 0, 0, 0)
  const data = new Date(`${iso.slice(0, 10)}T00:00:00`)
  return Math.round((data.getTime() - hoje.getTime()) / 86400000)
}

export const ROTULO_TIPO: Record<string, string> = {
  crlv: 'CRLV',
  licenciamento: 'Licenciamento',
  ipva: 'IPVA',
  seguro: 'Seguro',
  rntrc_antt: 'RNTRC (ANTT)',
  aet: 'AET',
  inspecao_tanque: 'Inspeção de tanque',
  ficha_emergencia: 'Ficha de emergência',
  tacografo: 'Tacógrafo',
  mopp: 'MOPP',
  cnh: 'CNH',
}

export const ROTULO_STATUS_DOC: Record<string, string> = {
  vigente: 'Vigente',
  vencendo: 'Vencendo',
  vencido: 'Vencido',
  renovado: 'Renovado',
}

export const ROTULO_STATUS_MULTA: Record<string, string> = {
  aguardando_indicacao: 'Aguardando indicação',
  indicada: 'Indicada',
  paga: 'Paga',
  recorrida: 'Recorrida',
  arquivada: 'Arquivada',
}

const TIPOS: Database['public']['Enums']['tipo_documento'][] = [
  'crlv',
  'licenciamento',
  'ipva',
  'seguro',
  'rntrc_antt',
  'aet',
  'inspecao_tanque',
  'ficha_emergencia',
  'tacografo',
  'mopp',
  'cnh',
]

// Situação do vencimento para a coluna "Situação" (âmbar só para alerta).
export function situacaoDoc(
  dias: number | null,
  status: string,
): { texto: string; alerta: boolean } {
  if (dias !== null && dias < 0)
    return { texto: `Vencido há ${Math.abs(dias)} dia(s)`, alerta: true }
  if (dias !== null && dias <= 7) return { texto: `Vence em ${dias} dia(s)`, alerta: true }
  if (dias !== null && dias <= 30) return { texto: `Vence em ${dias} dia(s)`, alerta: false }
  return { texto: ROTULO_STATUS_DOC[status] ?? status, alerta: false }
}

export default function Documentos() {
  const { empresaId } = usePapel()
  const [carregando, setCarregando] = useState(true)
  const [docs, setDocs] = useState<DocumentoLinha[]>([])
  const [multas, setMultas] = useState<MultaLinha[]>([])
  const [cavalos, setCavalos] = useState<{ id: string; placa: string; apelido: string }[]>([])

  // Novo documento
  const [tipoNovo, setTipoNovo] = useState<Database['public']['Enums']['tipo_documento']>('crlv')
  const [numeroNovo, setNumeroNovo] = useState('')
  const [vencimentoNovo, setVencimentoNovo] = useState('')
  const [caminhaoNovo, setCaminhaoNovo] = useState('')
  const [salvandoDoc, setSalvandoDoc] = useState(false)

  // Anexar arquivo
  const [anexando, setAnexando] = useState<{
    kind: 'documento' | 'multa'
    id: string
    nome: string
  } | null>(null)
  const [arquivo, setArquivo] = useState<File | null>(null)
  const [enviando, setEnviando] = useState(false)

  const carregar = useCallback(async () => {
    setCarregando(true)
    try {
      const [docRes, multaRes, cavaloRes] = await Promise.all([
        supabase
          .from('documento')
          .select(
            `id, tipo, numero, vencimento, status, arquivo,
             caminhao:documento_caminhao_id_fkey(placa, apelido),
             motorista:documento_motorista_id_fkey(codigo)`,
          )
          .order('vencimento', { ascending: true, nullsFirst: false }),
        supabase
          .from('multa')
          .select(
            `id, infracao, valor, data_hora, local, prazo_indicacao, status, arquivo,
             caminhao:multa_caminhao_id_fkey(placa, apelido)`,
          )
          .order('prazo_indicacao', { ascending: true, nullsFirst: false }),
        supabase.from('caminhao').select('id, placa, apelido').eq('ativo', true).order('placa'),
      ])
      if (docRes.error) throw docRes.error
      if (multaRes.error) throw multaRes.error
      if (cavaloRes.error) throw cavaloRes.error

      type Linha = Record<string, unknown>
      const docLinhas = (docRes.data ?? []) as Linha[]
      const multaLinhas = (multaRes.data ?? []) as Linha[]

      setDocs(
        docLinhas.map((d) => {
          const cam = d.caminhao as { placa: string; apelido: string } | null
          const mot = d.motorista as { codigo: string } | null
          return {
            ...(d as unknown as DocumentoLinha),
            caminhao_placa: cam?.placa ?? null,
            caminhao_apelido: cam?.apelido ?? null,
            motorista_codigo: mot?.codigo ?? null,
          }
        }),
      )
      setMultas(
        multaLinhas.map((m) => {
          const cam = m.caminhao as { placa: string; apelido: string } | null
          return {
            ...(m as unknown as MultaLinha),
            caminhao_placa: cam?.placa ?? null,
            caminhao_apelido: cam?.apelido ?? null,
          }
        }),
      )
      setCavalos((cavaloRes.data ?? []) as { id: string; placa: string; apelido: string }[])
    } catch {
      toast({
        title: 'Não foi possível carregar documentos e multas',
        description: 'Verifique a conexão e recarregue a página.',
        variant: 'destructive',
      })
    } finally {
      setCarregando(false)
    }
  }, [])

  useEffect(() => {
    carregar()
  }, [carregar])

  const salvarDocumento = async () => {
    if (!empresaId) {
      toast({
        title: 'Sem empresa vinculada ao seu acesso',
        description: 'Fale com a equipe VetorFrota para vincular sua transportadora.',
        variant: 'destructive',
      })
      return
    }
    if (!caminhaoNovo) {
      toast({ title: 'Escolha o caminhão do documento', variant: 'destructive' })
      return
    }
    setSalvandoDoc(true)
    try {
      const { error } = await supabase.from('documento').insert({
        empresa_id: empresaId,
        caminhao_id: caminhaoNovo,
        tipo: tipoNovo,
        numero: numeroNovo.trim() || null,
        vencimento: vencimentoNovo || null,
        status: 'vigente',
      })
      if (error) throw error
      toast({ title: 'Documento cadastrado' })
      setNumeroNovo('')
      setVencimentoNovo('')
      setCaminhaoNovo('')
      carregar()
    } catch {
      toast({ title: 'Não foi possível salvar o documento', variant: 'destructive' })
    } finally {
      setSalvandoDoc(false)
    }
  }

  const enviarArquivo = async () => {
    if (!anexando || !arquivo || !empresaId) return
    setEnviando(true)
    try {
      const path = await uploadArquivoDoc(arquivo, empresaId, anexando.kind, anexando.id)
      const tabela = anexando.kind === 'documento' ? 'documento' : 'multa'
      const { error } = await supabase.from(tabela).update({ arquivo: path }).eq('id', anexando.id)
      if (error) throw error
      toast({ title: 'Arquivo anexado' })
      setAnexando(null)
      setArquivo(null)
      carregar()
    } catch {
      toast({ title: 'Não foi possível anexar o arquivo', variant: 'destructive' })
    } finally {
      setEnviando(false)
    }
  }

  const abrirArquivo = async (kind: 'documento' | 'multa', linha: DocumentoLinha | MultaLinha) => {
    if (!linha.arquivo) return
    const ok = await abrirArquivoDoc(linha.arquivo)
    if (!ok) {
      toast({
        title: 'Não foi possível abrir o arquivo',
        description: 'Verifique a conexão e tente de novo.',
        variant: 'destructive',
      })
    }
  }

  return (
    <div className="space-y-8 pb-16">
      <PageTitulo
        titulo="Documentos e multas"
        subtitulo="Vencimentos da frota e multas com prazo de indicação do condutor"
      />

      {carregando ? (
        <div className="space-y-4">
          <Skeleton className="h-[180px] rounded-xl bg-black/5" />
          <Skeleton className="h-[180px] rounded-xl bg-black/5" />
        </div>
      ) : (
        <>
          {/* ===== Vencimentos (documentos) ===== */}
          <section aria-labelledby="doc-vencimentos">
            <h2
              id="doc-vencimentos"
              className="text-lg font-bold mb-3"
              style={{ color: CORES.texto }}
            >
              Vencimentos ({docs.length})
            </h2>
            <Cartao>
              {docs.length === 0 ? (
                <div className="p-6 text-sm" style={{ color: CORES.textoSecundario }}>
                  Nenhum documento cadastrado ainda. Cadastre o primeiro no formulário abaixo.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <caption className="sr-only">
                      Documentos ordenados pelo vencimento mais próximo
                    </caption>
                    <thead>
                      <tr className="border-b text-left" style={{ borderColor: CORES.borda }}>
                        <th scope="col" className="px-4 py-3 font-semibold">
                          Tipo
                        </th>
                        <th scope="col" className="px-4 py-3 font-semibold">
                          Número
                        </th>
                        <th scope="col" className="px-4 py-3 font-semibold">
                          Caminhão / Motorista
                        </th>
                        <th scope="col" className="px-4 py-3 font-semibold">
                          Vencimento
                        </th>
                        <th scope="col" className="px-4 py-3 font-semibold">
                          Situação
                        </th>
                        <th scope="col" className="px-4 py-3 font-semibold">
                          <span className="sr-only">Anexo</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {docs.map((d) => {
                        const dias = diasRestantes(d.vencimento)
                        const sit = situacaoDoc(dias, d.status)
                        return (
                          <tr
                            key={d.id}
                            className="border-b last:border-0"
                            style={{ borderColor: CORES.borda }}
                          >
                            <td className="px-4 py-3 font-semibold" style={{ color: CORES.texto }}>
                              {ROTULO_TIPO[d.tipo] ?? d.tipo}
                            </td>
                            <td className="px-4 py-3">{d.numero ?? '—'}</td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              {d.caminhao_placa
                                ? `${d.caminhao_placa} — ${d.caminhao_apelido}`
                                : d.motorista_codigo
                                  ? `Motorista ${d.motorista_codigo}`
                                  : '—'}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              {formatarData(d.vencimento)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span
                                className="font-semibold"
                                style={{ color: sit.alerta ? CORES.alerta : CORES.texto }}
                              >
                                {sit.texto}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex gap-2">
                                <Acao
                                  variante="contorno"
                                  className="min-h-[36px] px-3 text-xs"
                                  onClick={() =>
                                    setAnexando({
                                      kind: 'documento',
                                      id: d.id,
                                      nome: ROTULO_TIPO[d.tipo] ?? d.tipo,
                                    })
                                  }
                                >
                                  {d.arquivo ? 'Trocar arquivo' : 'Anexar'}
                                </Acao>
                                {d.arquivo && (
                                  <Acao
                                    variante="fantasma"
                                    className="min-h-[36px] px-3 text-xs"
                                    onClick={() => abrirArquivo('documento', d)}
                                  >
                                    Abrir
                                  </Acao>
                                )}
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Cartao>
          </section>

          {/* ===== Multas ===== */}
          <section aria-labelledby="doc-multas">
            <h2 id="doc-multas" className="text-lg font-bold mb-3" style={{ color: CORES.texto }}>
              Multas ({multas.length})
            </h2>
            <Cartao>
              {multas.length === 0 ? (
                <div className="p-6 text-sm" style={{ color: CORES.textoSecundario }}>
                  Nenhuma multa no período. Quando houver, o prazo de indicação do condutor aparece
                  aqui.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <caption className="sr-only">
                      Multas ordenadas pelo prazo de indicação mais próximo
                    </caption>
                    <thead>
                      <tr className="border-b text-left" style={{ borderColor: CORES.borda }}>
                        <th scope="col" className="px-4 py-3 font-semibold">
                          Infração
                        </th>
                        <th scope="col" className="px-4 py-3 font-semibold">
                          Caminhão
                        </th>
                        <th scope="col" className="px-4 py-3 font-semibold">
                          Data/hora
                        </th>
                        <th scope="col" className="px-4 py-3 font-semibold">
                          Valor
                        </th>
                        <th scope="col" className="px-4 py-3 font-semibold">
                          Prazo de indicação
                        </th>
                        <th scope="col" className="px-4 py-3 font-semibold">
                          Situação
                        </th>
                        <th scope="col" className="px-4 py-3 font-semibold">
                          <span className="sr-only">Anexo</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {multas.map((m) => {
                        const dias = diasRestantes(m.prazo_indicacao)
                        const alerta =
                          m.status === 'aguardando_indicacao' && dias !== null && dias <= 10
                        return (
                          <tr
                            key={m.id}
                            className="border-b last:border-0"
                            style={{ borderColor: CORES.borda }}
                          >
                            <td
                              className="px-4 py-3 font-semibold max-w-[280px]"
                              style={{ color: CORES.texto }}
                            >
                              {m.infracao}
                              {m.local ? (
                                <div
                                  className="text-xs font-normal"
                                  style={{ color: CORES.textoSecundario }}
                                >
                                  {m.local}
                                </div>
                              ) : null}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              {m.caminhao_placa
                                ? `${m.caminhao_placa} — ${m.caminhao_apelido}`
                                : '—'}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              {formatarData(m.data_hora)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              {m.valor != null
                                ? m.valor.toLocaleString('pt-BR', {
                                    style: 'currency',
                                    currency: 'BRL',
                                  })
                                : '—'}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              {m.prazo_indicacao ? (
                                <span
                                  className="font-semibold"
                                  style={{ color: alerta ? CORES.alerta : CORES.texto }}
                                >
                                  {formatarData(m.prazo_indicacao)}
                                  {dias !== null && dias >= 0
                                    ? ` (faltam ${dias} dia(s))`
                                    : ' (vencido)'}
                                </span>
                              ) : (
                                '—'
                              )}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              {ROTULO_STATUS_MULTA[m.status] ?? m.status}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex gap-2">
                                <Acao
                                  variante="contorno"
                                  className="min-h-[36px] px-3 text-xs"
                                  onClick={() =>
                                    setAnexando({ kind: 'multa', id: m.id, nome: m.infracao })
                                  }
                                >
                                  {m.arquivo ? 'Trocar arquivo' : 'Anexar'}
                                </Acao>
                                {m.arquivo && (
                                  <Acao
                                    variante="fantasma"
                                    className="min-h-[36px] px-3 text-xs"
                                    onClick={() => abrirArquivo('multa', m)}
                                  >
                                    Abrir
                                  </Acao>
                                )}
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Cartao>
          </section>

          {/* ===== Novo documento ===== */}
          <Cartao className="p-5">
            <h2 className="text-base font-bold mb-4" style={{ color: CORES.texto }}>
              Novo documento
            </h2>
            <form
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end"
              onSubmit={(ev) => {
                ev.preventDefault()
                salvarDocumento()
              }}
            >
              <div className="space-y-1.5">
                <Label htmlFor="doc-tipo">Tipo</Label>
                <Select value={tipoNovo} onValueChange={(v) => setTipoNovo(v as typeof tipoNovo)}>
                  <SelectTrigger
                    id="doc-tipo"
                    className="bg-white w-full"
                    style={{ borderColor: CORES.borda }}
                  >
                    <SelectValue placeholder="Escolha o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    {TIPOS.map((t) => (
                      <SelectItem key={t} value={t}>
                        {ROTULO_TIPO[t]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="doc-numero">Número (opcional)</Label>
                <Input
                  id="doc-numero"
                  value={numeroNovo}
                  onChange={(e) => setNumeroNovo(e.target.value)}
                  placeholder="Ex.: 01234567890"
                  className="bg-white"
                  style={{ borderColor: CORES.borda }}
                  autoComplete="off"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="doc-vencimento">Vencimento</Label>
                <Input
                  id="doc-vencimento"
                  type="date"
                  value={vencimentoNovo}
                  onChange={(e) => setVencimentoNovo(e.target.value)}
                  className="bg-white"
                  style={{ borderColor: CORES.borda }}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="doc-caminhao">Caminhão (placa)</Label>
                <Select value={caminhaoNovo} onValueChange={setCaminhaoNovo}>
                  <SelectTrigger
                    id="doc-caminhao"
                    className="bg-white w-full"
                    style={{ borderColor: CORES.borda }}
                  >
                    <SelectValue placeholder="Escolha a placa" />
                  </SelectTrigger>
                  <SelectContent>
                    {cavalos.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.placa} — {c.apelido}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Acao
                tipo="submit"
                disabled={salvandoDoc}
                className="sm:col-span-2 lg:col-span-1 w-full min-h-[44px]"
              >
                {salvandoDoc ? 'Salvando…' : 'Cadastrar documento'}
              </Acao>
            </form>
          </Cartao>
        </>
      )}

      {/* ===== Diálogo de anexo ===== */}
      <Dialog
        open={!!anexando}
        onOpenChange={(v) => {
          if (!v) {
            setAnexando(null)
            setArquivo(null)
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Anexar arquivo</DialogTitle>
            <DialogDescription>
              {anexando?.kind === 'documento' ? 'Documento: ' : 'Multa: '}
              {anexando?.nome}. PDF ou foto (JPG/PNG), até 10 MB.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="arquivo-doc">Arquivo</Label>
            <Input
              id="arquivo-doc"
              type="file"
              accept="application/pdf,image/jpeg,image/png"
              onChange={(e) => {
                const escolhido = e.target.files?.[0] ?? null
                if (escolhido && escolhido.size > 10 * 1024 * 1024) {
                  toast({
                    title: 'Arquivo muito grande',
                    description: 'O limite é 10 MB. Escolha um arquivo menor.',
                    variant: 'destructive',
                  })
                  e.target.value = ''
                  setArquivo(null)
                  return
                }
                setArquivo(escolhido)
              }}
              className="bg-white"
              style={{ borderColor: CORES.borda }}
            />
            {arquivo && (
              <p className="text-xs" style={{ color: CORES.textoSecundario }}>
                {arquivo.name} — {(arquivo.size / 1024 / 1024).toFixed(1)} MB
              </p>
            )}
          </div>
          <DialogFooter>
            <Acao
              variante="fantasma"
              onClick={() => {
                setAnexando(null)
                setArquivo(null)
              }}
            >
              Cancelar
            </Acao>
            <Acao onClick={enviarArquivo} disabled={enviando || !arquivo}>
              {enviando ? 'Enviando…' : 'Anexar'}
            </Acao>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
