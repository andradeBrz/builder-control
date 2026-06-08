import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { PedidoService } from '../../core/services/pedido.service';
import { ClienteService } from '../../core/services/cliente.service';
import { Pedido, StatusPedido } from '../../core/models/pedido.model';
import { Cliente } from '../../core/models/cliente.model';
import { NgxMaskDirective } from 'ngx-mask';

@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgxMaskDirective],
  template: `
    <div class="p-8 max-w-6xl mx-auto">
      
      <!-- Toast Alert -->
      @if (toastMessage()) {
        <div class="fixed top-4 right-4 z-50 transition-all duration-300 transform translate-y-0 opacity-100">
          <div [ngClass]="toastType() === 'success' ? 'bg-green-100 border-green-400 text-green-700' : 'bg-red-100 border-red-400 text-red-700'" 
               class="px-4 py-3 rounded-lg border shadow-lg flex items-center">
            @if (toastType() === 'success') {
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
            } @else {
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            }
            <span class="font-medium">{{ toastMessage() }}</span>
          </div>
        </div>
      }

      <!-- Cabeçalho -->
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold text-gray-800">Pedidos</h1>
        <button (click)="openModal()" 
                class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm transition-colors flex items-center">
          <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
          Novo Pedido
        </button>
      </div>

      <!-- Erro Geral -->
      @if (errorMessage()) {
        <div class="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
          <div class="flex">
            <div class="flex-shrink-0">
              <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
              </svg>
            </div>
            <div class="ml-3">
              <p class="text-sm text-red-700 font-medium">
                {{ errorMessage() }}
              </p>
            </div>
          </div>
        </div>
      }

      <!-- Tabela -->
      <div class="bg-white rounded-lg shadow overflow-hidden border border-gray-100">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Número</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cliente</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Valor Total</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th scope="col" class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            
            <!-- Loading -->
            @if (isLoading()) {
              @for (item of [1,2,3]; track item) {
                <tr class="animate-pulse">
                  <td class="px-6 py-4 whitespace-nowrap"><div class="h-4 bg-gray-200 rounded w-1/2"></div></td>
                  <td class="px-6 py-4 whitespace-nowrap"><div class="h-4 bg-gray-200 rounded w-3/4"></div></td>
                  <td class="px-6 py-4 whitespace-nowrap"><div class="h-4 bg-gray-200 rounded w-1/2"></div></td>
                  <td class="px-6 py-4 whitespace-nowrap"><div class="h-6 bg-gray-200 rounded-full w-24"></div></td>
                  <td class="px-6 py-4 whitespace-nowrap"><div class="h-4 bg-gray-200 rounded w-1/4 ml-auto"></div></td>
                </tr>
              }
            }
            <!-- Empty State -->
            @else if (pedidos().length === 0) {
              <tr>
                <td colspan="5" class="px-6 py-12 text-center text-gray-500">
                  <svg class="mx-auto h-12 w-12 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
                  Nenhum pedido encontrado.
                </td>
              </tr>
            }
            <!-- Dados -->
            @else {
              @for (pedido of sortedPedidos(); track pedido.id) {
                <tr class="hover:bg-gray-50 transition-colors">
                  <td class="px-6 py-4 whitespace-nowrap font-medium text-gray-900">#{{ pedido.numero }}</td>
                  <td class="px-6 py-4 whitespace-nowrap text-gray-700">{{ getNomeCliente(pedido.clienteId) || pedido.clienteNome || 'Desconhecido' }}</td>
                  <td class="px-6 py-4 whitespace-nowrap text-gray-700">{{ pedido.valorTotal | currency:'BRL' }}</td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span class="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full" [ngClass]="getStatusColor(pedido.status)">
                      {{ pedido.status }}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div class="flex justify-end gap-3">
                      <button (click)="openEditModal(pedido)" title="Editar Pedido" class="text-blue-500 hover:text-blue-700 transition-colors">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                        </svg>
                      </button>
                      <button (click)="openDeleteModal(pedido)" title="Excluir Pedido" class="text-red-500 hover:text-red-700 transition-colors">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              }
            }
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Novo/Editar Pedido -->
    @if (isModalOpen()) {
      <div class="fixed inset-0 z-40 flex items-center justify-center bg-black/50 bg-opacity-50">
        <div class="bg-white rounded-xl shadow-xl max-w-md w-full mx-4 overflow-hidden">
          <div class="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
            <h3 class="text-lg font-bold text-gray-900">{{ editingPedidoId() ? 'Editar Pedido' : 'Novo Pedido' }}</h3>
            <button (click)="closeModal()" class="text-gray-400 hover:text-gray-600">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
          </div>
          
          <form [formGroup]="pedidoForm" (ngSubmit)="salvarPedido()" class="p-6 space-y-4">
            
            <!-- Campo Número (Gerado auto) -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Número do Pedido</label>
              <input type="text" formControlName="numero" readonly class="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500">
            </div>

            <!-- Select de Cliente -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Cliente</label>
              <select formControlName="clienteId" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                <option value="" disabled selected>Selecione um cliente...</option>
                @for (cliente of clientes(); track cliente.id) {
                  <option [value]="cliente.id">{{ cliente.nome }}</option>
                }
              </select>
              @if (pedidoForm.get('clienteId')?.invalid && pedidoForm.get('clienteId')?.touched) {
                <p class="text-red-500 text-xs mt-1">Selecione um cliente.</p>
              }
              @if (clientes().length === 0) {
                <p class="text-orange-500 text-xs mt-1">Cadastre clientes primeiro.</p>
              }
            </div>

            <!-- Valor Total -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Valor Total (R$)</label>
              <input type="text" formControlName="valorTotal" mask="separator.2" thousandSeparator="." decimalMarker="," prefix="R$ " class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
              @if (pedidoForm.get('valorTotal')?.invalid && pedidoForm.get('valorTotal')?.touched) {
                <p class="text-red-500 text-xs mt-1">Informe um valor válido maior que zero.</p>
              }
            </div>

            <!-- Status -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Status Inicial</label>
              <select formControlName="status" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                <option value="Pendente">Pendente</option>
                <option value="Em Separação">Em Separação</option>
                <option value="Enviado">Enviado</option>
                <option value="Entregue">Entregue</option>
                <option value="Cancelado">Cancelado</option>
              </select>
            </div>

            <!-- Botões -->
            <div class="mt-6 flex justify-end gap-3 pt-4 border-t border-gray-100">
              <button type="button" (click)="closeModal()" class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">
                Cancelar
              </button>
              <button type="submit" [disabled]="pedidoForm.invalid || isSubmitting()" 
                      class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center">
                @if (isSubmitting()) {
                  <svg class="animate-spin h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                }
                Salvar Pedido
              </button>
            </div>

          </form>
        </div>
      </div>
    }

    <!-- Modal Exclusão -->
    @if (isDeleteModalOpen()) {
      <div class="fixed inset-0 z-40 flex items-center justify-center bg-black/50 bg-opacity-50">
        <div class="bg-white rounded-xl shadow-xl max-w-sm w-full mx-4 p-6 text-center transform transition-all duration-300 scale-100 opacity-100">
          <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
            <svg class="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
            </svg>
          </div>
          <h3 class="text-lg font-bold text-gray-900 mb-2">Excluir Pedido</h3>
          <p class="text-sm text-gray-500 mb-6">
            Tem certeza que deseja excluir o pedido <strong>#{{ pedidoToDelete()?.numero }}</strong>? Esta ação não pode ser desfeita.
          </p>
          <div class="flex justify-center gap-3">
            <button (click)="closeDeleteModal()" class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">
              Cancelar
            </button>
            <button (click)="confirmDelete()" [disabled]="isSubmitting()" 
                    class="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 disabled:opacity-50 flex items-center">
              @if (isSubmitting()) {
                <svg class="animate-spin h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              }
              Excluir
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class PedidosComponent implements OnInit {
  private pedidoService = inject(PedidoService);
  private clienteService = inject(ClienteService);
  private fb = inject(FormBuilder);

  pedidos = signal<Pedido[]>([]);
  clientes = signal<Cliente[]>([]);
  isLoading = signal<boolean>(true);
  errorMessage = signal<string>('');
  
  isModalOpen = signal<boolean>(false);
  isDeleteModalOpen = signal<boolean>(false);
  pedidoToDelete = signal<Pedido | null>(null);
  editingPedidoId = signal<string | null>(null);
  isSubmitting = signal<boolean>(false);

  toastMessage = signal<string>('');
  toastType = signal<'success' | 'error'>('success');
  
  pedidoForm: FormGroup;

  sortedPedidos = computed(() => {
    return [...this.pedidos()].sort((a, b) => b.createdAt - a.createdAt);
  });

  constructor() {
    this.pedidoForm = this.fb.group({
      numero: ['', Validators.required],
      clienteId: ['', Validators.required],
      valorTotal: ['', [Validators.required]],
      status: ['Pendente', Validators.required]
    });
  }

  ngOnInit() {
    this.carregarDados();
  }

  carregarDados() {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.pedidoService.listar().subscribe({
      next: (pedidos) => {
        this.pedidos.set(pedidos);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Erro ao listar pedidos', err);
        this.errorMessage.set('Não foi possível carregar os pedidos. Verifique sua conexão.');
        this.isLoading.set(false);
      }
    });

    this.clienteService.listar().subscribe({
      next: (clientes) => this.clientes.set(clientes),
      error: (err) => console.error('Erro ao listar clientes para o select', err)
    });
  }

  getNomeCliente(id: string): string {
    const cliente = this.clientes().find(c => c.id === id);
    return cliente ? cliente.nome : '';
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'Pendente': return 'bg-gray-100 text-gray-800';
      case 'Em Separação': return 'bg-yellow-100 text-yellow-800';
      case 'Enviado': return 'bg-blue-100 text-blue-800';
      case 'Entregue': return 'bg-green-100 text-green-800';
      case 'Cancelado': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  openModal() {
    this.editingPedidoId.set(null);
    this.pedidoForm.reset({
      numero: this.gerarNumeroPedido(),
      clienteId: '',
      valorTotal: null,
      status: 'Pendente'
    });
    this.isModalOpen.set(true);
  }

  openEditModal(pedido: Pedido) {
    if (!pedido.id) return;
    this.editingPedidoId.set(pedido.id);
    
    let valorFormatado = pedido.valorTotal.toString();
    if (valorFormatado.includes('.')) {
      valorFormatado = valorFormatado.replace('.', ',');
    } else {
      valorFormatado += ',00';
    }

    this.pedidoForm.patchValue({
      numero: pedido.numero,
      clienteId: pedido.clienteId,
      valorTotal: valorFormatado,
      status: pedido.status
    });
    this.isModalOpen.set(true);
  }

  closeModal() {
    this.isModalOpen.set(false);
  }

  async salvarPedido() {
    if (this.pedidoForm.invalid) return;

    this.isSubmitting.set(true);
    const formValues = this.pedidoForm.getRawValue();
    const id = this.editingPedidoId();

    const clienteNome = this.getNomeCliente(formValues.clienteId);
    
    let valorTotal = formValues.valorTotal;
    if (typeof valorTotal === 'string') {
      valorTotal = Number(valorTotal.replace(',', '.'));
    } else {
      valorTotal = Number(valorTotal);
    }
    
    try {
      if (id) {
        await this.pedidoService.atualizar(id, {
          numero: formValues.numero,
          clienteId: formValues.clienteId,
          clienteNome: clienteNome,
          valorTotal: valorTotal,
          status: formValues.status
        });
        this.showToast('Pedido atualizado com sucesso!', 'success');
      } else {
        await this.pedidoService.adicionar({
          numero: formValues.numero,
          clienteId: formValues.clienteId,
          clienteNome: clienteNome,
          valorTotal: valorTotal,
          status: formValues.status
        });
        this.showToast('Pedido cadastrado com sucesso!', 'success');
      }
      
      this.closeModal();
      this.carregarDados();
    } catch (error) {
      console.error(error);
      this.showToast('Erro ao tentar salvar o pedido. Tente novamente.', 'error');
    } finally {
      this.isSubmitting.set(false);
    }
  }

  openDeleteModal(pedido: Pedido) {
    this.pedidoToDelete.set(pedido);
    this.isDeleteModalOpen.set(true);
  }

  closeDeleteModal() {
    this.isDeleteModalOpen.set(false);
    this.pedidoToDelete.set(null);
  }

  async confirmDelete() {
    const pedido = this.pedidoToDelete();
    if (!pedido?.id) return;

    this.isSubmitting.set(true);
    try {
      await this.pedidoService.deletar(pedido.id);
      this.showToast('Pedido excluído com sucesso!', 'success');
      this.closeDeleteModal();
      this.carregarDados();
    } catch (error) {
      console.error(error);
      this.showToast('Erro ao tentar excluir o pedido.', 'error');
    } finally {
      this.isSubmitting.set(false);
    }
  }

  private showToast(message: string, type: 'success' | 'error' = 'success') {
    this.toastMessage.set(message);
    this.toastType.set(type);
    setTimeout(() => {
      this.toastMessage.set('');
    }, 3000);
  }

  private gerarNumeroPedido(): string {
    const datePart = new Date().getTime().toString().slice(-4);
    const randomPart = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${datePart}${randomPart}`;
  }
}
