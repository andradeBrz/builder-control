import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ClienteService } from '../../core/services/cliente.service';
import { Cliente } from '../../core/models/cliente.model';
import { NgxMaskDirective } from 'ngx-mask';

@Component({
  selector: 'app-clientes',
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

      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold text-gray-800">Clientes</h1>
        <button (click)="openCreateModal()" 
                class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm transition-colors flex items-center">
          <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
          Novo Cliente
        </button>
      </div>

      <div class="bg-white rounded-lg shadow overflow-hidden border border-gray-100">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nome</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Telefone</th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">CPF/CNPJ</th>
              <th scope="col" class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            
            <!-- Loading State: Skeleton -->
            @if (isLoading()) {
              @for (item of [1,2,3]; track item) {
                <tr class="animate-pulse">
                  <td class="px-6 py-4 whitespace-nowrap"><div class="h-4 bg-gray-200 rounded w-3/4"></div></td>
                  <td class="px-6 py-4 whitespace-nowrap"><div class="h-4 bg-gray-200 rounded w-1/2"></div></td>
                  <td class="px-6 py-4 whitespace-nowrap"><div class="h-4 bg-gray-200 rounded w-1/2"></div></td>
                  <td class="px-6 py-4 whitespace-nowrap text-right"><div class="h-4 bg-gray-200 rounded w-1/4 ml-auto"></div></td>
                </tr>
              }
            } 
            <!-- Empty State -->
            @else if (clientes().length === 0) {
              <tr>
                <td colspan="4" class="px-6 py-12 text-center text-gray-500">
                  <svg class="mx-auto h-12 w-12 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                  Nenhum cliente cadastrado ainda.
                </td>
              </tr>
            }
            <!-- Data State -->
            @else {
              @for (cliente of clientes(); track cliente.id) {
                <tr class="hover:bg-gray-50 transition-colors group">
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm font-medium text-gray-900">{{ cliente.nome }}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-500">{{ cliente.telefone }}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-500">{{ cliente.cpfCnpj }}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium flex justify-end gap-3">
                    <button (click)="openEditModal(cliente)" title="Editar Cliente" class="text-blue-500 hover:text-blue-700 transition-colors">
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                      </svg>
                    </button>
                    <button (click)="openDeleteModal(cliente)" title="Excluir Cliente" class="text-red-500 hover:text-red-700 transition-colors">
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                      </svg>
                    </button>
                  </td>
                </tr>
              }
            }
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Form (Create/Edit) -->
    @if (isFormModalOpen()) {
      <div class="fixed inset-0 z-40 flex items-center justify-center bg-black/50 bg-opacity-50 transition-opacity">
        <div class="bg-white rounded-xl shadow-xl max-w-md w-full mx-4 overflow-hidden transform transition-all duration-300 scale-100 opacity-100">
          <div class="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
            <h3 class="text-lg font-bold text-gray-900">{{ editingClienteId() ? 'Editar Cliente' : 'Novo Cliente' }}</h3>
            <button (click)="closeFormModal()" class="text-gray-400 hover:text-gray-600">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
          </div>
          
          <form [formGroup]="clienteForm" (ngSubmit)="submitForm()" class="p-6">
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Nome Completo</label>
                <input type="text" formControlName="nome" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                @if (clienteForm.get('nome')?.invalid && clienteForm.get('nome')?.touched) {
                  <p class="text-red-500 text-xs mt-1">Nome é obrigatório.</p>
                }
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                <input type="text" formControlName="telefone" mask="(00) 00000-0000||(00) 0000-0000" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="(00) 00000-0000">
                @if (clienteForm.get('telefone')?.invalid && clienteForm.get('telefone')?.touched) {
                  <p class="text-red-500 text-xs mt-1">Telefone inválido ou obrigatório.</p>
                }
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">CPF/CNPJ</label>
                <input type="text" formControlName="cpfCnpj" mask="000.000.000-00||00.000.000/0000-00" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="000.000.000-00">
                @if (clienteForm.get('cpfCnpj')?.invalid && clienteForm.get('cpfCnpj')?.touched) {
                  <p class="text-red-500 text-xs mt-1">CPF ou CNPJ inválido ou obrigatório.</p>
                }
              </div>
            </div>

            <div class="mt-6 flex justify-end gap-3">
              <button type="button" (click)="closeFormModal()" class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">
                Cancelar
              </button>
              <button type="submit" [disabled]="clienteForm.invalid || isSubmitting()" 
                      class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center">
                @if (isSubmitting()) {
                  <svg class="animate-spin h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                }
                Salvar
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
          <h3 class="text-lg font-bold text-gray-900 mb-2">Excluir Cliente</h3>
          <p class="text-sm text-gray-500 mb-6">
            Tem certeza que deseja excluir o cliente <strong>{{ clienteToDelete()?.nome }}</strong>? Esta ação não pode ser desfeita.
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

    <!-- Estilos de animação customizados removidos -->
  `
})
export class ClientesComponent implements OnInit {
  private clienteService = inject(ClienteService);
  private fb = inject(FormBuilder);

  clientes = signal<Cliente[]>([]);
  isLoading = signal<boolean>(true);

  isFormModalOpen = signal<boolean>(false);
  isDeleteModalOpen = signal<boolean>(false);
  editingClienteId = signal<string | null>(null);
  clienteToDelete = signal<Cliente | null>(null);
  isSubmitting = signal<boolean>(false);

  toastMessage = signal<string>('');
  toastType = signal<'success' | 'error'>('success');
  
  clienteForm: FormGroup;

  constructor() {
    this.clienteForm = this.fb.group({
      nome: ['', Validators.required],
      telefone: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(11)]],
      cpfCnpj: ['', [Validators.required, Validators.minLength(11), Validators.maxLength(14)]]
    });
  }

  ngOnInit() {
    this.carregarClientes();
  }

  carregarClientes() {
    this.isLoading.set(true);
    this.clienteService.listar().subscribe({
      next: (data) => {
        this.clientes.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Erro ao carregar clientes:', err);
        this.showToast('Erro ao carregar clientes.', 'error');
        this.isLoading.set(false);
      }
    });
  }

  openCreateModal() {
    this.editingClienteId.set(null);
    this.clienteForm.reset();
    this.isFormModalOpen.set(true);
  }

  openEditModal(cliente: Cliente) {
    if (!cliente.id) return;
    this.editingClienteId.set(cliente.id);
    this.clienteForm.patchValue({
      nome: cliente.nome,
      telefone: cliente.telefone,
      cpfCnpj: cliente.cpfCnpj
    });
    this.isFormModalOpen.set(true);
  }

  closeFormModal() {
    this.isFormModalOpen.set(false);
  }

  async submitForm() {
    if (this.clienteForm.invalid) return;

    this.isSubmitting.set(true);
    const formValue = this.clienteForm.value;
    const id = this.editingClienteId();

    try {
      if (id) {
        await this.clienteService.atualizar(id, formValue);
        this.showToast('Cliente atualizado com sucesso!');
      } else {
        await this.clienteService.adicionar(formValue);
        this.showToast('Cliente adicionado com sucesso!');
      }
      this.closeFormModal();
      this.carregarClientes();
    } catch (error) {
      console.error(error);
      this.showToast('Ocorreu um erro ao salvar.', 'error');
    } finally {
      this.isSubmitting.set(false);
    }
  }

  openDeleteModal(cliente: Cliente) {
    this.clienteToDelete.set(cliente);
    this.isDeleteModalOpen.set(true);
  }

  closeDeleteModal() {
    this.isDeleteModalOpen.set(false);
    this.clienteToDelete.set(null);
  }

  async confirmDelete() {
    const cliente = this.clienteToDelete();
    if (!cliente?.id) return;

    this.isSubmitting.set(true);
    try {
      await this.clienteService.deletar(cliente.id);
      this.showToast('Cliente excluído com sucesso!');
      this.closeDeleteModal();
      this.carregarClientes();
    } catch (error) {
      console.error(error);
      this.showToast('Ocorreu um erro ao excluir.', 'error');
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
}
