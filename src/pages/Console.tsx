// Console VetorFrota (equipe): Fila de exceções — seção 8.
// 4 cartões (na fila, R$ em jogo/mês, tempo médio, % no prazo) + tabela com
// Em jogo, Cliente, O que está fora do lugar, Agente, Ação sugerida, Resolver.
// Pode ficar vazia: telemetria e lançamentos de viagem ainda não alimentam de verdade.

import { useEffect, useState, useCallback, useRef } from 'react'
import { supabase } from '@/lib/supabase/client'
import type { Database } from '@/lib/supabase/types'
import { PageTitulo, CartaoNumero, Cartao, Acao } from '@/components/ui/vetorfrota'
import { CORES, ROTULO_FONTE } from '@/lib/visual'
import { formatarMoeda } from '@/lib/calculos'
import { Skeleton } from '@/components/ui/skeleton'
import { usePapel } from '@/hooks/use-papel'
import { Link } from 'react-router-dom'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

type Excecao = {
  id: string
  tipo: string
  titulo: string
  descricao: string
  impacto_mensal: number | null
  prazo: string | null
  agente: string
  acao_sugerida: string | null
  status: string
  empresa_nome: string | null
  caminhao_apelido: string | null
  motorista_codigo: string | null
  criado_em: string
}

const ROTULO_STATUS: Record<string, string> = {
  aberta: 'Aberta',
  com_a_equipe: 'Com a equipe',
  aguardando_o_cliente: 'Aguardando o cliente',
  resolvida: 'Resolvida',
  descartada: 'Descartada',
}

const ROTULO_AGENTE: Record<string, string> = {
  motorista: 'Motorista',
  patio: 'Pátio',
  telemetria: 'Telemetria',
  administrativo: 'Administrativo',
  fechamento: 'Fechamento',
}

// Status que contam como "na fila" — o mesmo union de status_excecao do banco
const ABERTAS: Database['public']['Enums']['status_excecao'][] = [
  'aberta',
  'com_a_equipe',
  'aguardando_o_cliente',
]

export default function Console() {
  const { ehEquipe, carregando: papelCarregando } = usePapel()
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(false)
  const [lista, setLista] = useState<Excecao[]>([])
  const [resolvendo, setResolvendo] = useState<Excecao | null>(null)
  const [resolucao, setResolucao] = useState('')
  const [salvando, setSalvando] = useState(false)

  const carregar = useCallback(async () => {
    setCarregando(true)
    setErro(false)
    try {
      const { data, error } = await supabase
        .from('excecao')
        .select(
          `id, tipo, titulo, descricao, impacto_mensal, prazo, agente, acao_sugerida, status,
           criado_em, caminhao(camelido:apelido), motorista(codigo), empresa(nome)`,
        )
        .in('status', ABERTAS)
        .order('criado_em', { ascending: false })
      if (error) throw error
      const linhas: Excecao[] = (data ?? []).map((e: Record<string, unknown>) => {
        const cam = Array.isArray(e.caminhao)
          ? e.caminhao[0]
          : (e.caminhao as { apelido: string } | null)
        const mot = Array.isArray(e.motorista)
          ? e.motorista[0]
          : (e.motorista as { codigo: string } | null)
        const emp = Array.isArray(e.empresa) ? e.empresa[0] : (e.empresa as { nome: string } | null)
        return {
          ...(e as unknown as Excecao),
          caminhao_apelido: cam?.apelido ?? null,
          motorista_codigo: mot?.codigo ?? null,
          empresa_nome: emp?.nome ?? null,
        }
      })
      setLista(linhas)
    } catch {
      setErro(true)
    } finally {
      setCarregando(false)
    }
  }, [])

  useEffect(() => {
    // Só consulta a fila quando o papel confirmou equipe — o cliente não lê exceção.
    if (!papelCarregando && ehEquipe) carregar()
  }, [carregar, papelCarregando, ehEquipe])

  const resolver = async () => {
    if (!resolvendo) return
    setSalvando(true)
    await supabase
      .from('excecao')
      .update({ status: 'resolvida', resolucao: resolucao.trim() || null })
      .eq('id', resolvendo.id)
    setSalvando(false)
    setResolvendo(null)
    setResolucao('')
    carregar()
  }

  // Métricas dos 4 cartões (calculadas pelo sistema, nunca pela IA)
  const naFila = lista.length
  const emJogo = lista.reduce((s, e) => s + (Number(e.impacto_mensal) || 0), 0)
  const diasAberta = (d: string) =>
    Math.max(0, Math.floor((Date.now() - new Date(d).getTime()) / 86400000))
  const tempoMedio =
    naFila > 0 ? Math.round(lista.reduce((s, e) => s + diasAberta(e.criado_em), 0) / naFila) : 0
  const noPrazo =
    naFila > 0
      ? Math.round(
          (lista.filter((e) => !e.prazo || new Date(e.prazo) >= new Date()).length / naFila) * 100,
        )
      : 100

  // Cliente (ou papel ainda desconhecido) não entra no Console: aviso com volta ao Início
  if (!papelCarregando && !ehEquipe) {
    return (
      <div className="space-y-6 pb-16 max-w-xl">
        <PageTitulo titulo="Central de operação" subtitulo="Acesso restrito" />
        <Cartao>
          <div className="p-6 space-y-4">
            <p className="text-sm font-semibold" style={{ color: CORES.texto }}>
              Este espaço é da equipe VetorFrota.
            </p>
            <p className="text-sm" style={{ color: CORES.textoSecundario }}>
              A fila de exceções e os dados de todos os clientes ficam no Console da equipe. Seu
              acesso é ao Painel da sua transportadora.
            </p>
            <Link to="/inicio" className="inline-block">
              <Acao variante="contorno">Ir para o Início</Acao>
            </Link>
          </div>
        </Cartao>
      </div>
    )
  }

  if (papelCarregando) {
    return (
      <div className="space-y-4 pb-16">
        <Skeleton className="h-8 w-72 bg-black/5" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[110px] rounded-xl bg-black/5" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-16">
      <PageTitulo
        titulo="Central de operação"
        subtitulo="Fila de exceções do Console — o que está fora do lugar em cada cliente"
      />

      {erro && (
        <div
          className="rounded-xl border p-4 text-sm"
          style={{ borderColor: CORES.alerta, background: CORES.alertaFundo, color: CORES.texto }}
          role="alert"
        >
          Não foi possível carregar a fila. Verifique a conexão e recarregue a página.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {carregando ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[110px] rounded-xl bg-black/5" />
          ))
        ) : (
          <>
            <CartaoNumero
              rotulo="Na fila"
              valor={String(naFila)}
              detalhe={naFila > 0 ? 'Exceções aguardando ação' : 'Nada na fila agora'}
              alerta={naFila > 0}
            />
            <CartaoNumero
              rotulo="Em jogo por mês"
              valor={emJogo > 0 ? formatarMoeda(emJogo) : '—'}
              detalhe={emJogo > 0 ? 'Soma do impacto mensal estimado' : 'Sem impacto estimado'}
            />
            <CartaoNumero
              rotulo="Tempo médio para resolver"
              valor={naFila > 0 ? `${tempoMedio} ${tempoMedio === 1 ? 'dia' : 'dias'}` : '—'}
              detalhe={naFila > 0 ? 'Tempo em aberto das exceções' : 'Nada em aberto'}
            />
            <CartaoNumero
              rotulo="Resolvidos no prazo"
              valor={naFila > 0 ? `${noPrazo}%` : '—'}
              detalhe={naFila > 0 ? 'Dentro do prazo combinado' : 'Nada em aberto'}
            />
          </>
        )}
      </div>

      <section aria-labelledby="fila-titulo">
        <h2 id="fila-titulo" className="text-lg font-bold mb-3" style={{ color: CORES.texto }}>
          Fila de exceções
        </h2>
        <Cartao>
          {carregando ? (
            <div className="p-6 space-y-2">
              <Skeleton className="h-8 w-full bg-black/5" />
              <Skeleton className="h-8 w-full bg-black/5" />
              <Skeleton className="h-8 w-2/3 bg-black/5" />
            </div>
          ) : lista.length === 0 ? (
            <div className="p-6 text-sm" style={{ color: CORES.textoSecundario }}>
              Nada na fila. Quando telemetria ou um lançamento de viagem apontar algo fora do lugar
              — consumo abaixo da base, abastecimento sem foto, marcha lenta alta, rastreador sem
              dados — a exceção aparece aqui.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left" style={{ borderColor: CORES.borda }}>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Em jogo
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Cliente
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      O que está fora do lugar
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Agente
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Ação sugerida pela IA
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      <span className="sr-only">Resolver</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {lista.map((e) => {
                    const atrasada = e.prazo && new Date(e.prazo) < new Date()
                    return (
                      <tr
                        key={e.id}
                        className="border-b last:border-0"
                        style={{ borderColor: CORES.borda }}
                      >
                        <td className="px-4 py-3 whitespace-nowrap">
                          {e.impacto_mensal != null && Number(e.impacto_mensal) > 0 ? (
                            <span className="font-semibold" style={{ color: CORES.texto }}>
                              {formatarMoeda(Number(e.impacto_mensal))}
                            </span>
                          ) : e.prazo ? (
                            <span
                              className="font-semibold"
                              style={{ color: atrasada ? CORES.alerta : CORES.texto }}
                            >
                              {atrasada ? 'Prazo vencido' : 'Prazo'}{' '}
                              {new Date(e.prazo).toLocaleDateString('pt-BR')}
                            </span>
                          ) : (
                            <span style={{ color: CORES.textoSecundario }}>—</span>
                          )}
                        </td>
                        <td
                          className="px-4 py-3 max-w-[180px] truncate"
                          title={e.empresa_nome ?? ''}
                        >
                          {e.empresa_nome ?? '—'}
                        </td>
                        <td className="px-4 py-3 max-w-[360px]">
                          <div className="font-semibold" style={{ color: CORES.texto }}>
                            {e.titulo}
                          </div>
                          <div className="mt-0.5 text-xs" style={{ color: CORES.textoSecundario }}>
                            {e.descricao}
                            {e.caminhao_apelido ? ` · ${e.caminhao_apelido}` : ''}
                            {e.motorista_codigo ? ` · ${e.motorista_codigo}` : ''}
                            {' · '}
                            {ROTULO_STATUS[e.status] ?? e.status}
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {ROTULO_AGENTE[e.agente] ?? e.agente}
                        </td>
                        <td
                          className="px-4 py-3 max-w-[280px] text-xs"
                          style={{ color: CORES.textoSecundario }}
                        >
                          {e.acao_sugerida ?? '—'}
                        </td>
                        <td className="px-4 py-3">
                          <Acao
                            variante="contorno"
                            className="min-h-[36px] px-3 text-xs"
                            onClick={() => {
                              setResolvendo(e)
                              setResolucao('')
                            }}
                          >
                            Resolver
                          </Acao>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Cartao>
        <p className="mt-2 text-xs" style={{ color: CORES.textoSecundario }}>
          Fonte dos lançamentos: {ROTULO_FONTE.lido_de_foto_pela_ia}. Cálculo sempre pelo sistema —
          a IA só sugere a ação.
        </p>
      </section>

      <Dialog
        open={!!resolvendo}
        onOpenChange={(v) => {
          if (!v) setResolvendo(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Resolver exceção</DialogTitle>
            <DialogDescription>{resolvendo?.titulo}</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="resolucao">O que foi feito</Label>
            <Textarea
              id="resolucao"
              value={resolucao}
              onChange={(ev) => setResolucao(ev.target.value)}
              placeholder="Ex.: motorista acionado, foto do cupom recebida e conferida."
              className="min-h-[96px] bg-white"
              style={{ borderColor: CORES.borda }}
            />
          </div>
          <DialogFooter>
            <Acao variante="fantasma" onClick={() => setResolvendo(null)}>
              Cancelar
            </Acao>
            <Acao onClick={resolver} disabled={salvando}>
              {salvando ? 'Salvando…' : 'Marcar como resolvida'}
            </Acao>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
