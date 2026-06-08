import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Auth } from '@angular/fire/auth';
import { Observable, from } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { Cliente } from '../models/cliente.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ClienteService {
  private http = inject(HttpClient);
  private auth = inject(Auth);

  private collectionName = 'clientes';
  private projectId = environment.firebase.projectId;
  private baseUrl = `https://firestore.googleapis.com/v1/projects/${this.projectId}/databases/(default)/documents`;

  private async getHeaders(): Promise<HttpHeaders> {
    const user = this.auth.currentUser;
    if (!user) throw new Error('Usuário não autenticado');
    const token = await user.getIdToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  private get currentUserId(): string {
    const user = this.auth.currentUser;
    if (!user) throw new Error('Usuário não autenticado');
    return user.uid;
  }

  private toFirestoreDocument(obj: any): any {
    const fields: any = {};
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'string') {
        fields[key] = { stringValue: value };
      } else if (typeof value === 'number') {
        if (Number.isInteger(value)) {
          fields[key] = { integerValue: value.toString() };
        } else {
          fields[key] = { doubleValue: value };
        }
      } else if (typeof value === 'boolean') {
        fields[key] = { booleanValue: value };
      } else if (value === null) {
        fields[key] = { nullValue: null };
      }
    }
    return { fields };
  }

  private fromFirestoreDocument(doc: any): any {
    const obj: any = {};
    if (doc.fields) {
      for (const [key, valueObj] of Object.entries(doc.fields)) {
        const typeKey = Object.keys(valueObj as any)[0];
        let val = (valueObj as any)[typeKey];
        if (typeKey === 'integerValue') val = parseInt(val, 10);
        if (typeKey === 'doubleValue') val = parseFloat(val);
        obj[key] = val;
      }
    }
    if (doc.name) {
      const parts = doc.name.split('/');
      obj.id = parts[parts.length - 1];
    }
    return obj;
  }

  listar(): Observable<Cliente[]> {
    const url = `${this.baseUrl}:runQuery`;
    
    return from(this.getHeaders()).pipe(
      switchMap(headers => {
        const body = {
          structuredQuery: {
            from: [{ collectionId: this.collectionName }],
            where: {
              fieldFilter: {
                field: { fieldPath: 'userId' },
                op: 'EQUAL',
                value: { stringValue: this.currentUserId }
              }
            }
          }
        };
        return this.http.post<any[]>(url, body, { headers });
      }),
      map(response => {
        return response
          .filter(item => item.document)
          .map(item => this.fromFirestoreDocument(item.document) as Cliente);
      })
    );
  }

  async adicionar(cliente: Omit<Cliente, 'id' | 'userId' | 'createdAt'>): Promise<string> {
    const url = `${this.baseUrl}/${this.collectionName}`;
    const headers = await this.getHeaders();
    
    const novoCliente: Cliente = {
      ...cliente,
      userId: this.currentUserId,
      createdAt: Date.now()
    };
    
    const body = this.toFirestoreDocument(novoCliente);
    
    return new Promise((resolve, reject) => {
      this.http.post<any>(url, body, { headers }).subscribe({
        next: (res) => resolve(this.fromFirestoreDocument(res).id),
        error: (err) => reject(err)
      });
    });
  }

  async atualizar(id: string, cliente: Partial<Omit<Cliente, 'id' | 'userId' | 'createdAt'>>): Promise<void> {
    if (!id) throw new Error('ID do cliente é obrigatório para atualização');
    
    // O PATCH no Firestore REST precisa do updateMask para não sobrescrever tudo
    const updateMask = Object.keys(cliente).map(key => `updateMask.fieldPaths=${key}`).join('&');
    const url = `${this.baseUrl}/${this.collectionName}/${id}?${updateMask}`;
    const headers = await this.getHeaders();
    
    const body = this.toFirestoreDocument(cliente);

    return new Promise((resolve, reject) => {
      this.http.patch(url, body, { headers }).subscribe({
        next: () => resolve(),
        error: (err) => reject(err)
      });
    });
  }

  async deletar(id: string): Promise<void> {
    if (!id) throw new Error('ID do cliente é obrigatório para exclusão');
    
    const url = `${this.baseUrl}/${this.collectionName}/${id}`;
    const headers = await this.getHeaders();

    return new Promise((resolve, reject) => {
      this.http.delete(url, { headers }).subscribe({
        next: () => resolve(),
        error: (err) => reject(err)
      });
    });
  }
}
