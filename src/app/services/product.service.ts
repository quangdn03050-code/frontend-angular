import { Injectable, Injector, inject, runInInjectionContext } from '@angular/core';
import {
  Firestore,
  collection,
  collectionData,
  addDoc,
  updateDoc,
  deleteDoc,
  doc
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';

export interface Product {
  id?: string;
  name: string;
  price: number;
  stock: number;
  category: string;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private firestore = inject(Firestore);
  private injector = inject(Injector);
  private colRef = collection(this.firestore, 'products');

  getProducts(): Observable<Product[]> {
    return runInInjectionContext(this.injector, () =>
      collectionData(this.colRef, { idField: 'id' }) as Observable<Product[]>
    );
  }

  addProduct(product: Omit<Product, 'id'>) {
    return runInInjectionContext(this.injector, () => addDoc(this.colRef, product));
  }

  updateProduct(id: string, product: Partial<Product>) {
    const docRef = doc(this.firestore, 'products', id);
    return runInInjectionContext(this.injector, () => updateDoc(docRef, product));
  }

  deleteProduct(id: string) {
    const docRef = doc(this.firestore, 'products', id);
    return runInInjectionContext(this.injector, () => deleteDoc(docRef));
  }
}