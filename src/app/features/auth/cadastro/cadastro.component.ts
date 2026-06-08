import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-cadastro',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 relative">
      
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

      <div class="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-md">
        <div>
          <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Crie sua conta
          </h2>
        </div>
        
        <form class="mt-8 space-y-6" [formGroup]="cadastroForm" (ngSubmit)="onSubmit()">
          
          <div *ngIf="errorMessage" class="bg-red-50 text-red-500 p-3 rounded text-sm text-center">
            {{ errorMessage }}
          </div>

          <div class="rounded-md shadow-sm space-y-4">
            <div>
              <label for="nome" class="block text-sm font-medium text-gray-700">Nome Completo</label>
              <input id="nome" type="text" formControlName="nome"
                class="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm mt-1"
                placeholder="Seu nome">
              <div *ngIf="cadastroForm.get('nome')?.touched && cadastroForm.get('nome')?.invalid" class="text-red-500 text-xs mt-1">
                <span *ngIf="cadastroForm.get('nome')?.errors?.['required']">O nome é obrigatório.</span>
              </div>
            </div>

            <div>
              <label for="email" class="block text-sm font-medium text-gray-700">E-mail</label>
              <input id="email" type="email" formControlName="email"
                class="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm mt-1"
                placeholder="seu@email.com">
              <div *ngIf="cadastroForm.get('email')?.touched && cadastroForm.get('email')?.invalid" class="text-red-500 text-xs mt-1">
                <span *ngIf="cadastroForm.get('email')?.errors?.['required']">O e-mail é obrigatório.</span>
                <span *ngIf="cadastroForm.get('email')?.errors?.['email']">Digite um e-mail válido.</span>
              </div>
            </div>

            <div>
              <label for="password" class="block text-sm font-medium text-gray-700">Senha</label>
              <div class="relative mt-1">
                <input id="password" [type]="isPasswordVisible ? 'text' : 'password'" formControlName="password"
                  class="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm pr-10"
                  placeholder="Sua senha">
                <button type="button" (click)="togglePasswordVisibility()" class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-700">
                  <svg *ngIf="!isPasswordVisible" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <svg *ngIf="isPasswordVisible" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                </button>
              </div>
              <div *ngIf="cadastroForm.get('password')?.touched && cadastroForm.get('password')?.invalid" class="text-red-500 text-xs mt-1">
                <span *ngIf="cadastroForm.get('password')?.errors?.['required']">A senha é obrigatória.</span>
                <span *ngIf="cadastroForm.get('password')?.errors?.['minlength']">A senha deve ter pelo menos 6 caracteres.</span>
              </div>
            </div>

            <div>
              <label for="confirmPassword" class="block text-sm font-medium text-gray-700">Confirme a Senha</label>
              <div class="relative mt-1">
                <input id="confirmPassword" [type]="isConfirmPasswordVisible ? 'text' : 'password'" formControlName="confirmPassword"
                  class="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm pr-10"
                  placeholder="Confirme sua senha">
                <button type="button" (click)="toggleConfirmPasswordVisibility()" class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-700">
                  <svg *ngIf="!isConfirmPasswordVisible" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <svg *ngIf="isConfirmPasswordVisible" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                </button>
              </div>
              <div *ngIf="cadastroForm.get('confirmPassword')?.touched && cadastroForm.get('confirmPassword')?.invalid" class="text-red-500 text-xs mt-1">
                <span *ngIf="cadastroForm.get('confirmPassword')?.errors?.['required']">Confirmar a senha é obrigatório.</span>
              </div>
              <div *ngIf="cadastroForm.errors?.['passwordMismatch'] && cadastroForm.get('confirmPassword')?.touched" class="text-red-500 text-xs mt-1">
                As senhas não coincidem.
              </div>
            </div>
          </div>

          <div>
            <button type="submit" [disabled]="cadastroForm.invalid || isLoading"
              class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed">
              <span *ngIf="isLoading" class="mr-2">
                <svg class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </span>
              {{ isLoading ? 'Carregando...' : 'Cadastrar' }}
            </button>
          </div>

          <div class="text-center text-sm">
            <p class="text-gray-600">
              Já tem uma conta? 
              <a routerLink="/login" class="font-medium text-blue-600 hover:text-blue-500">
                Faça login
              </a>
            </p>
          </div>
        </form>
      </div>
    </div>
  `
})
export class CadastroComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  cadastroForm: FormGroup;
  isLoading = false;
  errorMessage = '';

  isPasswordVisible = false;
  isConfirmPasswordVisible = false;
  toastMessage = signal<string>('');
  toastType = signal<'success' | 'error'>('success');

  constructor() {
    this.cadastroForm = this.fb.group({
      nome: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  togglePasswordVisibility() {
    this.isPasswordVisible = !this.isPasswordVisible;
  }

  toggleConfirmPasswordVisibility() {
    this.isConfirmPasswordVisible = !this.isConfirmPasswordVisible;
  }

  showToast(message: string, type: 'success' | 'error' = 'success') {
    this.toastMessage.set(message);
    this.toastType.set(type);
    setTimeout(() => this.toastMessage.set(''), 3000);
  }

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;
    if (password !== confirmPassword) {
      return { passwordMismatch: true };
    }
    return null;
  }

  async onSubmit() {
    if (this.cadastroForm.invalid) {
      this.cadastroForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    const { nome, email, password } = this.cadastroForm.value;

    try {
      await this.authService.cadastrar(nome, email, password);
      this.showToast('Cadastro realizado com sucesso!', 'success');
      setTimeout(() => {
        this.router.navigate(['/pedidos']);
      }, 800);
    } catch (error: any) {
      this.errorMessage = error.message || 'Erro ao tentar realizar o cadastro.';
      this.showToast('Falha no cadastro', 'error');
    } finally {
      this.isLoading = false;
    }
  }
}
