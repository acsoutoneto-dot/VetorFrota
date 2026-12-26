import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { PackageOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { supabase } from '@/lib/supabase/client'
import { descartarComprovante, enviarComprovante } from '@/lib/comprovantes'
import { abrirZip } from '@/lib/zip'

const TABELAS = [
  'abastecimento_diesel',
  'abastecimento_arla',
  'despesa_viagem',
  'adiantamento',
  'viagem_carga',
]
const CODIGO = /[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/i

/** Recebe um .zip (ou vários arquivos) com o código do lançamento no nome e anexa cada um. */
export function EnviarPacote({ aoTerminar }: { aoTerminar: () => void }) {
  const entrada = useRef<HTMLInputElement>(null)
  const [andamento, setAndamento] = useState<string | null>(null)

  const processar = async (escolhidos: File[]) => {
    if (escolhidos.length === 0) return
    setAndamento('Abrindo…')
    let anexados = 0
    let jaTinham = 0
    const falhas: string[] = []
    try {
      const listas = await Promise.all(
        escolhidos.map((f) => (/\.zip$/i.test(f.name) ? abrirZip(f) : Promise.resolve([f]))),
      )
      const arquivos = listas.flat()
      const ids = arquivos
        .map((f) => f.name.match(CODIGO)?.[0].toLowerCase())
        .filter((x): x is string => Boolean(x))
      const alvo = new Map<
        string,
        { tabela: string; empresa_id: string; periodo_id: string | null; foto: string | null }
      >()
      if (ids.length > 0) {
        for (const tabela of TABELAS) {
          const { data, error } = await supabase
            .from(tabela as 'abastecimento_diesel')
            .select('id, empresa_id, periodo_id, foto_comprovante')
            .in('id', ids)
          if (error) throw error
          for (const r of data ?? []) alvo.set(r.id, { ...r, tabela, foto: r.foto_comprovante })
        }
      }
      for (const [i, arquivo] of arquivos.entries()) {
        setAndamento(`Enviando ${i + 1} de ${arquivos.length}…`)
        const id = arquivo.name.match(CODIGO)?.[0].toLowerCase()
        const l = id ? alvo.get(id) : undefined
        if (!id || !l?.periodo_id) {
          falhas.push(arquivo.name)
          continue
        }
        if (l.foto) {
          jaTinham++
          continue
        }
        const envio = await enviarComprovante(arquivo, l.empresa_id, l.periodo_id)
        if (envio.ok === false) {
          falhas.push(arquivo.name)
          continue
        }
        const { data, error } = await supabase
          .from(l.tabela as 'abastecimento_diesel')
          .update({ foto_comprovante: envio.caminho })
          .eq('id', id)
          .select('id')
        if (error || !data?.length) {
          await descartarComprovante(envio.caminho)
          falhas.push(arquivo.name)
        } else {
          l.foto = envio.caminho
          anexados++
        }
      }
      const partes = [`${anexados} comprovante${anexados === 1 ? '' : 's'} anexado${anexados === 1 ? '' : 's'}`]
      if (jaTinham > 0) partes.push(`${jaTinham} já tinha${jaTinham === 1 ? '' : 'm'} foto`)
      if (falhas.length > 0) {
        partes.push(`${falhas.length} sem lançamento correspondente ou com erro`)
        toast.warning(partes.join('; ') + '.', { description: falhas.slice(0, 5).join(', '), duration: 15000 })
      } else toast.success(partes.join('; ') + '.', { duration: 10000 })
    } catch {
      toast.error('Não consegui abrir o pacote. Confira o arquivo e a internet.')
    } finally {
      setAndamento(null)
      aoTerminar()
    }
  }

  return (
    <>
      <input
        ref={entrada}
        type="file"
        multiple
        accept=".zip,application/zip,image/*,application/pdf"
        className="hidden"
        aria-label="Pacote de comprovantes"
        onChange={(e) => {
          processar(Array.from(e.target.files ?? []))
          e.target.value = ''
        }}
      />
      <Button
        type="button"
        variant="outline"
        className="min-h-[44px]"
        disabled={andamento !== null}
        onClick={() => entrada.current?.click()}
      >
        <PackageOpen className="w-4 h-4 mr-1.5" />
        {andamento ?? 'Enviar pacote'}
      </Button>
    </>
  )
}
