import { Injectable, inject } from '@angular/core';
import { 
  Auth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  updateProfile,
  updateEmail 
} from '@angular/fire/auth';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private auth = inject(Auth);

  async cadastrar(nome: string, email: string, senha: string): Promise<void> {
    try {
      const userCredential = await createUserWithEmailAndPassword(this.auth, email, senha);
      if (userCredential.user) {
        await updateProfile(userCredential.user, {
          displayName: nome
        });
      }
    } catch (error: any) {
      throw new Error(this.tratarErroFirebase(error.code) || 'Ocorreu um erro ao criar a conta.');
    }
  }

  async login(email: string, senha: string): Promise<void> {
    try {
      await signInWithEmailAndPassword(this.auth, email, senha);
    } catch (error: any) {
      throw new Error(this.tratarErroFirebase(error.code) || 'Ocorreu um erro ao fazer login.');
    }
  }

  async atualizarPerfil(nome: string, email: string): Promise<void> {
    try {
      const user = this.auth.currentUser;
      if (!user) throw new Error('Usuário não autenticado.');

      if (nome !== user.displayName) {
        await updateProfile(user, { displayName: nome });
      }

      if (email !== user.email) {
        await updateEmail(user, email);
      }
    } catch (error: any) {
      throw new Error(this.tratarErroFirebase(error.code) || 'Ocorreu um erro ao atualizar o perfil.');
    }
  }

  async logout(): Promise<void> {
    try {
      await signOut(this.auth);
    } catch (error: any) {
      throw new Error('Ocorreu um erro ao sair da conta.');
    }
  }

  private tratarErroFirebase(codigo: string): string {
    switch (codigo) {
      case 'auth/email-already-in-use':
        return 'Este e-mail já está em uso.';
      case 'auth/invalid-email':
        return 'O e-mail fornecido é inválido.';
      case 'auth/weak-password':
        return 'A senha deve ter pelo menos 6 caracteres.';
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'E-mail ou senha incorretos.';
      default:
        console.error('Erro detalhado do Firebase:', codigo);
        return `Ocorreu um erro inesperado (${codigo || 'desconhecido'}). Tente novamente mais tarde.`;
    }
  }
}
