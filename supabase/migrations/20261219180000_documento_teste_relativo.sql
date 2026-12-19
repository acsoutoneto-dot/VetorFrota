-- Item 1 do cartão "Documentos e multas": documento de teste da Transalcool com
-- vencimento RELATIVO a hoje (current_date + 20 dias), não data fixa. A migração
-- 20261219160000 inseriu a linha com data literal; aqui o vencimento é recalculado
-- para hoje + 20 dias (a linha é recriada caso tenha sido removida) e qualquer
-- exceção aberta com prazo antigo é descartada para o motor gerar de novo.

update public.documento
set vencimento = current_date + interval '20 days',
    status = 'vigente',
    observacao = 'Documento de teste da Fase B — vence em 20 dias (relativo a hoje)'
where empresa_id = '11111111-1111-1111-1111-111111111111'
  and numero = 'TESTE-CRLV-HPX1E81';

insert into public.documento (empresa_id, caminhao_id, tipo, numero, vencimento, status, observacao)
select '11111111-1111-1111-1111-111111111111',
       c.id,
       'crlv',
       'TESTE-CRLV-HPX1E81',
       current_date + interval '20 days',
       'vigente',
       'Documento de teste da Fase B — vence em 20 dias (relativo a hoje)'
from public.caminhao c
where c.empresa_id = '11111111-1111-1111-1111-111111111111'
  and c.placa = 'HPX1E81'
  and not exists (
    select 1 from public.documento d
    where d.empresa_id = '11111111-1111-1111-1111-111111111111'
      and d.numero = 'TESTE-CRLV-HPX1E81'
  );

-- Exceção aberta com prazo antigo sai da fila; o motor recria no prazo novo.
update public.excecao e
set status = 'descartada'
from public.documento d
where e.tipo = 'documento'
  and e.empresa_id = '11111111-1111-1111-1111-111111111111'
  and e.caminhao_id = d.caminhao_id
  and d.numero = 'TESTE-CRLV-HPX1E81'
  and e.prazo is distinct from d.vencimento
  and e.status in ('aberta', 'com_a_equipe', 'aguardando_o_cliente');
