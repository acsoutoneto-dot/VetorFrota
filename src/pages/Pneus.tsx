// Pneus: cadastro e consulta por NÚMERO DE FOGO (único), vinculado ao caminhão
// com posição no veículo, marca, km atual e data da última movimentação.
// Número de fogo repetido é recusado. Movimentação via WhatsApp fica para depois.

import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase/client'
import { PageTitulo, Cartao, Acao } from '@/components/ui/vetorfrota'
import { CORES } from '@/lib/visual'
import { Skeleton } from '@/components/ui/skeleton'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from '@/hooks/use-toast'
import { usePapel } from '@/hooks/use-papel'

type Pneu = {
  id: string
  numero_fogo: string
  veiculo_placa: string | null
  posicao_atual: string | null
  km_atual: number | null
  marca: string | null
  sulco_mm: number | null
  data_ultima_movimentacao: string | null
  status: string
}

type Cavalo = { id: string; placa: string; apelido: string }

const POSICOES = [
  'Eixo 1 — esquerda',
  'Eixo 1 — direita',
  'Eixo 2 — esquerda externa',
  'Eixo 2 — esquerda interna',
  'Eixo 2 — direita interna',
  'Eixo 2 — direita externa',
  'Eixo 3 — esquerda externa',
  'Eixo 3 — esquerda interna',
  'Eixo 3 — direita interna',
  'Eixo 3 — direita externa',
  'Eixo 4 — esquerda externa',
  'Eixo 4 — esquerda interna',
  'Eixo 4 — direita interna',
  'Eixo 4 — direita externa',
  'Reboque — esquerda',
  'Reboque — direita',
  'Estepe',
]

export default function Pneus() {
  const { empresaId } = usePapel()
  const [carregando, setCarregando] = useState(true)
  const [lista, setLista] = useState<Pneu[]>([])
  const [cavalos, setCavalos] = useState<Cavalo[]>([])

  // formulário
  const [numeroFogo, setNumeroFogo] = useState('')
  const [placa, setPlaca] = useState('')
  const [posicao, setPosicao] = useState('')
  const [marca, setMarca] = useState('')
  const [kmAtual, setKmAtual] = useState('')
  const [sulcoMm, setSulcoMm] = useState('')
  const [dataInstalacao, setDataInstalacao] = useState('')
  const [salvando, setSalvando] = useState(false)

  const carregar = useCallback(async () => {
    setCarregando(true)
    try {
      const { data: pneus, error } = await supabase
        .from('pneu')
        .select(
          'id, numero_fogo, veiculo_placa, posicao_atual, km_atual, marca, sulco_mm, data_ultima_movimentacao, status',
        )
        .order('numero_fogo')
      if (error) throw error
      setLista((pneus ?? []) as Pneu[])

      const { data: caminhoes } = await supabase
        .from('caminhao')
        .select('id, placa, apelido')
        .eq('ativo', true)
        .order('placa')
      setCavalos(caminhoes ?? [])
    } catch {
      toast({
        title: 'Não foi possível carregar os pneus',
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

  const salvar = async () => {
    const fogo = numeroFogo.trim().toUpperCase()
    if (!fogo) {
      toast({ title: 'Informe o número de fogo', variant: 'destructive' })
      return
    }
    if (!placa) {
      toast({ title: 'Escolha o caminhão (placa)', variant: 'destructive' })
      return
    }
    setSalvando(true)
    try {
      const { error } = await supabase.from('pneu').insert({
        empresa_id: empresaId ?? undefined,
        numero_fogo: fogo,
        veiculo_placa: placa,
        posicao_atual: posicao || null,
        km_atual: kmAtual ? Number(kmAtual.replace('.', '').replace(',', '.')) : null,
        marca: marca.trim() || null,
        sulco_mm: sulcoMm ? Number(sulcoMm.replace(',', '.')) : null,
        data_ultima_movimentacao: dataInstalacao || null,
        status: 'em_uso',
      })
      if (error) {
        if (error.code === '23505' || /duplicate|unique/i.test(error.message)) {
          toast({
            title: 'Número de fogo já cadastrado',
            description: `O fogo ${fogo} já existe. Cada número é único.`,
            variant: 'destructive',
          })
        } else {
          throw error
        }
      } else {
        toast({ title: `Pneu ${fogo} cadastrado`, description: `Vinculado à placa ${placa}.` })
        setNumeroFogo('')
        setPlaca('')
        setPosicao('')
        setMarca('')
        setKmAtual('')
        setSulcoMm('')
        setDataInstalacao('')
        carregar()
      }
    } catch {
      toast({ title: 'Não foi possível salvar o pneu', variant: 'destructive' })
    } finally {
      setSalvando(false)
    }
  }

  return (
    <div className="space-y-8 pb-16">
      <PageTitulo
        titulo="Pneus"
        subtitulo="Cadastro e consulta por número de fogo, vinculados ao caminhão"
      />

      {/* Cadastro */}
      <Cartao className="p-5">
        <h2 className="text-base font-bold mb-4" style={{ color: CORES.texto }}>
          Novo pneu
        </h2>
        <form
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end"
          onSubmit={(ev) => {
            ev.preventDefault()
            salvar()
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="fogo">Número de fogo</Label>
            <Input
              id="fogo"
              value={numeroFogo}
              onChange={(e) => setNumeroFogo(e.target.value)}
              placeholder="Ex.: 12345"
              className="bg-white"
              style={{ borderColor: CORES.borda }}
              autoComplete="off"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="placa-pneu">Caminhão (placa)</Label>
            <Select value={placa} onValueChange={setPlaca}>
              <SelectTrigger
                id="placa-pneu"
                className="bg-white w-full"
                style={{ borderColor: CORES.borda }}
              >
                <SelectValue placeholder="Escolha a placa" />
              </SelectTrigger>
              <SelectContent>
                {cavalos.map((c) => (
                  <SelectItem key={c.id} value={c.placa}>
                    {c.placa} — {c.apelido}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="posicao">Posição no veículo</Label>
            <Select value={posicao} onValueChange={setPosicao}>
              <SelectTrigger
                id="posicao"
                className="bg-white w-full"
                style={{ borderColor: CORES.borda }}
              >
                <SelectValue placeholder="Escolha a posição" />
              </SelectTrigger>
              <SelectContent>
                {POSICOES.map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="marca">Marca</Label>
            <Input
              id="marca"
              value={marca}
              onChange={(e) => setMarca(e.target.value)}
              placeholder="Ex.: Michelin"
              className="bg-white"
              style={{ borderColor: CORES.borda }}
              autoComplete="off"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="km-atual">KM atual</Label>
            <Input
              id="km-atual"
              value={kmAtual}
              onChange={(e) => setKmAtual(e.target.value)}
              inputMode="numeric"
              placeholder="Ex.: 850000"
              className="bg-white"
              style={{ borderColor: CORES.borda }}
              autoComplete="off"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sulco-mm">Sulco (mm)</Label>
            <Input
              id="sulco-mm"
              value={sulcoMm}
              onChange={(e) => setSulcoMm(e.target.value)}
              inputMode="decimal"
              placeholder="Ex.: 12,5"
              className="bg-white"
              style={{ borderColor: CORES.borda }}
              autoComplete="off"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="data-inst">Data da última movimentação</Label>
            <Input
              id="data-inst"
              type="date"
              value={dataInstalacao}
              onChange={(e) => setDataInstalacao(e.target.value)}
              className="bg-white"
              style={{ borderColor: CORES.borda }}
            />
          </div>
          <Acao
            tipo="submit"
            disabled={salvando}
            className="sm:col-span-2 lg:col-span-1 w-full min-h-[44px]"
          >
            {salvando ? 'Salvando…' : 'Cadastrar pneu'}
          </Acao>
        </form>
      </Cartao>

      {/* Consulta */}
      <section aria-labelledby="consulta-pneus">
        <h2 id="consulta-pneus" className="text-lg font-bold mb-3" style={{ color: CORES.texto }}>
          Pneus cadastrados ({lista.length})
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
              Nenhum pneu cadastrado ainda.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left" style={{ borderColor: CORES.borda }}>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Número de fogo
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Caminhão
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Posição
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Marca
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Sulco (mm)
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      KM atual
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Última movimentação
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Situação
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {lista.map((p) => (
                    <tr
                      key={p.id}
                      className="border-b last:border-0"
                      style={{ borderColor: CORES.borda }}
                    >
                      <td className="px-4 py-3 font-semibold" style={{ color: CORES.texto }}>
                        {p.numero_fogo}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">{p.veiculo_placa ?? '—'}</td>
                      <td className="px-4 py-3">{p.posicao_atual ?? '—'}</td>
                      <td className="px-4 py-3">{p.marca ?? '—'}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {p.sulco_mm != null ? p.sulco_mm.toLocaleString('pt-BR') : '—'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {p.km_atual != null ? `${p.km_atual.toLocaleString('pt-BR')} km` : '—'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {p.data_ultima_movimentacao
                          ? new Date(`${p.data_ultima_movimentacao}T12:00:00`).toLocaleDateString(
                              'pt-BR',
                            )
                          : '—'}
                      </td>
                      <td className="px-4 py-3">{p.status === 'em_uso' ? 'Em uso' : p.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Cartao>
      </section>
    </div>
  )
}
