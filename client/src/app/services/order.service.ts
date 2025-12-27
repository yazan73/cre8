import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface CreateOrderRequest {
  productId: string;
  prompt?: string;
  file?: File;
}

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private readonly baseUrl = `${environment.apiUrl}/api/orders/create-order`;

  constructor(private http: HttpClient) {}

  create(payload: CreateOrderRequest): Observable<any> {
    const form = new FormData();
    form.append('productId', payload.productId);
    if (payload.prompt) form.append('prompt', payload.prompt);
    if (payload.file) form.append('file', payload.file);
    return this.http.post(this.baseUrl, form);
  }
}
