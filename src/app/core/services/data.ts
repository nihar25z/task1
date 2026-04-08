import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Data {

  private apiUrl = 'https://dummyjson.com/products?limit=100';

  constructor(private http: HttpClient) {}

  getInstitutes(): Observable<any[]> {
    console.log('Fetching institutes from API...');
    return this.http.get<any[]>(this.apiUrl);
  }
  
}
