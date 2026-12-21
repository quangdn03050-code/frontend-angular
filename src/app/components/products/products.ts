import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { Product, ProductService } from '../../services/product.service';

@Component({
  selector: 'app-products',
  imports: [CommonModule, FormsModule],
  templateUrl: './products.html',
  styleUrl: './products.scss'
})
export class Products implements OnInit {
  private productService = inject(ProductService);

  products$!: Observable<Product[]>;
  editingId: string | null = null;
  errorMsg = '';

  form: Omit<Product, 'id'> = {
    name: '',
    price: 0,
    stock: 0,
    category: 'Đồ uống'
  };

  ngOnInit() {
    this.products$ = this.productService.getProducts();
  }

  async onSubmit() {
    this.errorMsg = '';
    if (!this.form.name.trim() || this.form.price < 0 || this.form.stock < 0) {
      this.errorMsg = 'Vui lòng nhập tên sản phẩm, giá và tồn kho hợp lệ.';
      return;
    }

    try {
      if (this.editingId) {
        await this.productService.updateProduct(this.editingId, { ...this.form });
      } else {
        await this.productService.addProduct({ ...this.form });
      }
      this.resetForm();
    } catch {
      this.errorMsg = 'Không lưu được sản phẩm. Kiểm tra Firestore Rules trên Firebase Console.';
    }
  }

  onEdit(item: Product) {
    this.editingId = item.id ?? null;
    this.form = {
      name: item.name,
      price: item.price,
      stock: item.stock,
      category: item.category
    };
  }

  async onDelete(id?: string) {
    if (!id) return;
    try {
      await this.productService.deleteProduct(id);
      if (this.editingId === id) {
        this.resetForm();
      }
    } catch {
      this.errorMsg = 'Không xóa được sản phẩm.';
    }
  }

  resetForm() {
    this.editingId = null;
    this.form = { name: '', price: 0, stock: 0, category: 'Đồ uống' };
  }
}