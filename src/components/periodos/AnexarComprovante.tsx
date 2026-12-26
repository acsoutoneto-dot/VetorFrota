import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { Paperclip } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { supabase } from '@/lib/supabase/client'
import { descartarComprovante, enviarComprovante } from '@/lib/comprovantes'

/** Anexa a foto ou o PDF a um lançamento que já existe, mesmo com a prestação fechada. */
export function AnexarComprovante(props: {
  tabela: string
  id: string
  empresaId: string
  periodoId: string
  descricao: string
  aoAnexar: (caminho: string) => void
}) {
  const entrada = useRef<HTMLInputElement>(null)
  const [enviando, setEnviando] = useState(false)

  const enviar = async (arquivo?: File) => {
    if (!arquivo) return
    setEnviando(true)
    const envio = await enviarComprovante(arquivo, props.empresaId, props.periodoId)
    if (envio.ok === false) {
      setEnviando(false)
      toast.error(envio.erro)
      return
    }
    const { data, error } = await supabase
      .from(props.tabela as 'abastecimento_diesel')
      .update({ foto_comprovante: envio.caminho })
      .eq('id', props.id)
      .select('id')
    setEnviando(false)
    if (error || !data?.length) {
      await descartarComprovante(envio.caminho)
      toast.error('A foto não foi anexada. Tente de novo.')
      return
    }
    toast.success('Comprovante anexado.')
    props.aoAnexar(envio.caminho)
  }

  return (
    <>
      <input
        ref={entrada}
        type="file"
        accept="image/*,application/pdf"
        className="hidden"
        aria-label={`Comprovante de ${props.descricao}`}
        onChange={(e) => {
          enviar(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-8 text-xs text-amber-800"
        disabled={enviando}
        onClick={() => entrada.current?.click()}
      >
        <Paperclip className="w-3.5 h-3.5 mr-1" />
        {enviando ? 'Enviando…' : 'Anexar'}
      </Button>
    </>
  )
}
