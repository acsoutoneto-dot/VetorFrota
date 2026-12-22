import { useState } from 'react'
import { Camera } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { ehPdf, urlComprovante } from '@/lib/comprovantes'

export function BotaoComprovante({ caminho }: { caminho?: string }) {
  const [aberto, setAberto] = useState(false)
  const [url, setUrl] = useState<string | null>(null)
  const [erro, setErro] = useState(false)

  if (!caminho) return <span className="text-[11px] text-amber-700">Sem foto</span>

  const abrir = async () => {
    setErro(false)
    setUrl(null)
    setAberto(true)
    const endereco = await urlComprovante(caminho)
    if (endereco) setUrl(endereco)
    else setErro(true)
  }

  return (
    <>
      <Button type="button" variant="outline" size="sm" className="h-8 text-xs" onClick={abrir}>
        <Camera className="w-3.5 h-3.5 mr-1" />
        Ver comprovante
      </Button>
      <Dialog open={aberto} onOpenChange={setAberto}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-base">Comprovante</DialogTitle>
          </DialogHeader>
          {erro && <p className="text-sm">Não foi possível abrir o comprovante.</p>}
          {!erro && !url && <p className="text-sm text-slate-500">Abrindo…</p>}
          {url && !ehPdf(caminho) && (
            <img src={url} alt="Comprovante do lançamento" className="max-h-[70vh] w-full object-contain" />
          )}
          {url && (
            <a href={url} target="_blank" rel="noopener noreferrer" className="text-sm underline">
              Abrir em outra aba
            </a>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
