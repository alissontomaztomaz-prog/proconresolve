export const STATUSES = ["Nova","Em análise","Aguardando manifestação","Audiência agendada","Em negociação","Resolvida","Não resolvida","Arquivada"] as const;
export type Status = typeof STATUSES[number];
export interface Complaint {
  id?: number;
  protocolo: string;
  abertura: string; // AAAA-MM-DD
  reclamante: string; cpf?: string; telefone?: string; email?: string;
  empresa: string; cnpj?: string; enderecoEmpresa?: string;
  categoria: string; relato: string; pedidos: string; observacoes?: string;
  status: Status;
  criadoEm: number;
}
export const EM_ANDAMENTO: Status[] = ["Nova","Em análise","Aguardando manifestação","Audiência agendada","Em negociação"];
export const FINALIZADAS: Status[] = ["Resolvida","Não resolvida","Arquivada"];
