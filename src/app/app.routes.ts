import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { CadastroComponent } from './features/auth/cadastro/cadastro.component';
import { authGuard } from './core/guards/auth.guard';
import { PedidosComponent } from './features/pedidos/pedidos.component';
import { ClientesComponent } from './features/clientes/clientes.component';
import { ConfiguracoesComponent } from './features/configuracoes/configuracoes.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: 'cadastro',
    component: CadastroComponent
  },
  {
    path: 'pedidos',
    component: PedidosComponent,
    canActivate: [authGuard]
  },
  {
    path: 'clientes',
    component: ClientesComponent,
    canActivate: [authGuard]
  },
  {
    path: 'configuracoes',
    component: ConfiguracoesComponent,
    canActivate: [authGuard]
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
