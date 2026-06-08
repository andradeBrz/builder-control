export type StatusPedido = 'Pendente' | 'Em Separação' | 'Enviado' | 'Entregue' | 'Cancelado';

export interface Pedido {
  id?: string;
  userId: string;
  numero: string;
  clienteId: string;
  clienteNome?: string;
  valorTotal: number;
  status: StatusPedido;
  createdAt: number;
}
