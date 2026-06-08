import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { SidebarComponent } from './core/components/sidebar/sidebar.component';
import { Auth, authState } from '@angular/fire/auth';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SidebarComponent],
  template: `
    <div class="flex h-screen bg-gray-50 overflow-hidden">
      <!-- Sidebar é exibida condicionalmente se houver um usuário autenticado e não for tela de login/cadastro -->
      @if (user() && !isAuthRoute()) {
        <app-sidebar></app-sidebar>
      }
      
      <!-- O conteúdo principal ocupa o restante da tela -->
      <main class="flex-1 overflow-y-auto">
        <router-outlet></router-outlet>
      </main>
    </div>
  `
})
export class App {
  private auth = inject(Auth);
  private router = inject(Router);
  
  user = toSignal(authState(this.auth));
  
  isAuthRoute = signal(true);

  constructor() {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      const url = event.urlAfterRedirects || event.url;
      this.isAuthRoute.set(url.includes('/login') || url.includes('/cadastro'));
    });
  }
}

