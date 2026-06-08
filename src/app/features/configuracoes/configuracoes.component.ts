import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Auth, authState } from '@angular/fire/auth';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-configuracoes',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="p-8 max-w-4xl mx-auto">
      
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

      <div class="mb-6">
        <h1 class="text-2xl font-bold text-gray-800">Configurações de Perfil</h1>
        <p class="text-sm text-gray-500 mt-1">Atualize suas informações pessoais abaixo.</p>
      </div>

      <div class="bg-white rounded-lg shadow border border-gray-100 p-6">
        @if (isLoading()) {
          <div class="animate-pulse space-y-4">
            <div class="h-4 bg-gray-200 rounded w-1/4"></div>
            <div class="h-10 bg-gray-200 rounded w-full"></div>
            <div class="h-4 bg-gray-200 rounded w-1/4 mt-4"></div>
            <div class="h-10 bg-gray-200 rounded w-full"></div>
            <div class="h-10 bg-gray-200 rounded w-32 mt-6"></div>
          </div>
        } @else {
          <form [formGroup]="perfilForm" (ngSubmit)="salvarPerfil()" class="space-y-6 max-w-xl">
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Nome Completo</label>
              <input type="text" formControlName="nome" 
                     class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              @if (perfilForm.get('nome')?.invalid && perfilForm.get('nome')?.touched) {
                <p class="text-red-500 text-xs mt-1">Nome é obrigatório.</p>
              }
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
              <input type="email" formControlName="email" 
                     class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              @if (perfilForm.get('email')?.invalid && perfilForm.get('email')?.touched) {
                <p class="text-red-500 text-xs mt-1">Digite um e-mail válido.</p>
              }
              <p class="text-xs text-gray-500 mt-2">
                <svg class="w-4 h-4 inline mr-1 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                Atenção: A alteração de e-mail pode exigir uma reautenticação (login novamente) por motivos de segurança do Firebase.
              </p>
            </div>

            <div class="pt-4 flex items-center">
              <button type="submit" [disabled]="perfilForm.invalid || isSubmitting() || !perfilForm.dirty" 
                      class="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center transition-colors">
                @if (isSubmitting()) {
                  <svg class="animate-spin h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                }
                Salvar Alterações
              </button>
              @if (!perfilForm.dirty && !isLoading()) {
                <span class="ml-4 text-sm text-gray-500">Nenhuma alteração pendente.</span>
              }
            </div>
            
          </form>
        }
      </div>
    </div>

    <!-- Estilos de animação removidos, usando classes Tailwind nativas onde possível -->
  `
})
export class ConfiguracoesComponent implements OnInit {
  private fb = inject(FormBuilder);
  private auth = inject(Auth);
  private authService = inject(AuthService);

  perfilForm: FormGroup;
  isLoading = signal<boolean>(true);
  isSubmitting = signal<boolean>(false);

  toastMessage = signal<string>('');
  toastType = signal<'success' | 'error'>('success');

  constructor() {
    this.perfilForm = this.fb.group({
      nome: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]]
    });
  }

  ngOnInit() {
    authState(this.auth).subscribe(user => {
      if (user) {
        this.perfilForm.patchValue({
          nome: user.displayName || '',
          email: user.email || ''
        });
      }
      this.isLoading.set(false);
    });
  }

  async salvarPerfil() {
    if (this.perfilForm.invalid) return;

    this.isSubmitting.set(true);
    const { nome, email } = this.perfilForm.value;

    try {
      await this.authService.atualizarPerfil(nome, email);
      this.showToast('Perfil atualizado com sucesso!');
      
      this.perfilForm.markAsPristine();
    } catch (error: any) {
      console.error(error);
      if (error.message.includes('auth/requires-recent-login')) {
        this.showToast('Segurança: Por favor, saia e faça login novamente para alterar seu e-mail.', 'error');
      } else {
        this.showToast(error.message || 'Erro ao atualizar o perfil.', 'error');
      }
    } finally {
      this.isSubmitting.set(false);
    }
  }

  private showToast(message: string, type: 'success' | 'error' = 'success') {
    this.toastMessage.set(message);
    this.toastType.set(type);
    setTimeout(() => {
      this.toastMessage.set('');
    }, 4000);
  }
}
