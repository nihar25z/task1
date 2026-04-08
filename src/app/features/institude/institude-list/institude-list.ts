import { Component, OnInit, ViewChild } from '@angular/core';
import { Data } from '../../../core/services/data';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinner, MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { BehaviorSubject, combineLatest, map } from 'rxjs';

export interface Product {
  id: number;
  title: string;
  category: string;
  brand: string;
  tags: string[];
  price: number;
  rating: number;
  thumbnail: string;
}

export interface InstitutesResponse {
  products: Product[];
}


@Component({
  selector: 'app-institude-list',
  imports: [MatCardModule,MatSelectModule,MatButtonModule,MatInputModule,MatFormFieldModule,MatCardModule,CommonModule,MatProgressSpinnerModule,MatPaginatorModule,FormsModule,MatProgressSpinner],
  templateUrl: './institude-list.html',
  styleUrl: './institude-list.scss',
  
})
export class InstitudeList  implements OnInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  // ---------------- STATE ----------------
  private products$ = new BehaviorSubject<Product[]>([]);
  loading = true;

  // Filters
  selectedCategory$ = new BehaviorSubject<string>('');
  selectedBrand$ = new BehaviorSubject<string>('');
  search$ = new BehaviorSubject<string>('');
  sort$ = new BehaviorSubject<string>(''); // priceAsc, priceDesc

  // Pagination
  pageIndex$ = new BehaviorSubject<number>(0);
  pageSize = 10;

  // ---------------- FILTERED DATA ----------------
  filteredProducts$ = combineLatest([
    this.products$,
    this.selectedCategory$,
    this.selectedBrand$,
    this.search$,
    this.sort$
  ]).pipe(
    map(([products, category, brand, search, sort]) => {
      let result = [...products];

      // FILTERS
      result = result.filter(p =>
        (!category || p.category === category) &&
        (!brand || p.brand === brand) &&
        (!search || p.title.toLowerCase().includes(search.toLowerCase()))
      );

      // SORTING
      if (sort === 'priceAsc') {
        result.sort((a, b) => a.price - b.price);
      } else if (sort === 'priceDesc') {
        result.sort((a, b) => b.price - a.price);
      }

      return result;
    })
  );

  // ---------------- PAGINATION ----------------
  paginatedProducts$ = combineLatest([
    this.filteredProducts$,
    this.pageIndex$
  ]).pipe(
    map(([data, pageIndex]) => {
      const start = pageIndex * this.pageSize;
      return data.slice(start, start + this.pageSize);
    })
  );

  // ---------------- DROPDOWNS ----------------
  categories$ = this.products$.pipe(
    map(products => [...new Set(products.map(p => p.category))])
  );

  brands$ = combineLatest([
    this.products$,
    this.selectedCategory$
  ]).pipe(
    map(([products, category]) => [
      ...new Set(
        products
          .filter(p => !category || p.category === category)
          .map(p => p.brand)
      )
    ])
  );

  // ---------------- INIT ----------------
  constructor(private dataService: Data) {}

  ngOnInit(): void {
    this.dataService.getInstitutes().subscribe({
      next: (res: any) => {
        const institutes = res as InstitutesResponse;
        this.products$.next(institutes?.products || []);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  // ---------------- HANDLERS ----------------
  onCategoryChange(value: string) {
    this.selectedCategory$.next(value);
    this.selectedBrand$.next('');
    this.resetPagination();
  }

  onBrandChange(value: string) {
    this.selectedBrand$.next(value);
    this.resetPagination();
  }


  onSearch(value: string) {
    this.search$.next(value);
    this.resetPagination();
  }

  onSortChange(value: string) {
    this.sort$.next(value);
  }

  onPageChange(event: PageEvent) {
    this.pageIndex$.next(event.pageIndex);
  }

  clearFilters() {
    this.selectedCategory$.next('');
    this.selectedBrand$.next('');
    this.search$.next('');
    this.sort$.next('');
    this.resetPagination();
  }

  resetPagination() {
    this.pageIndex$.next(0);
    if (this.paginator) {
      this.paginator.firstPage();
    }
  }

}





