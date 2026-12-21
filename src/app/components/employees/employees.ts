import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Employee, EmployeeService } from './employee.service';

@Component({
  selector: 'app-employees',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employees.html',
  styleUrl: './employees.scss'
})
export class Employees implements OnInit {
  private service = inject(EmployeeService);
  private cdr = inject(ChangeDetectorRef);
  employees: Employee[] = [];
  editingId: string | null = null;
  errorMsg = '';

  form: Employee = { name: '', role: '', phone: '', salary: 0 };

  ngOnInit() {
    this.load();
  }

  load() {
    this.errorMsg = '';
    this.service.getAll().subscribe({
    next: (data) => {
    this.employees = data;
    this.cdr.detectChanges();
  },
    error: () =>
    (this.errorMsg = 'Không kết nối được API tại http://localhost:3000/api/employees')
    });
  }

  save() {
    if (!this.form.name.trim() || !this.form.role.trim()) {
      this.errorMsg = 'Vui lòng nhập tên và chức vụ.';
      return;
    }

    const payload: Employee = {
      name: this.form.name.trim(),
      role: this.form.role.trim(),
      phone: (this.form.phone || '').trim(),
      salary: Number(this.form.salary || 0)
    };

    const req$ = this.editingId
      ? this.service.update(this.editingId, payload)
      : this.service.create(payload);

    req$.subscribe({
      next: () => {
        this.reset();
        this.load();
      },
      error: () =>
        (this.errorMsg = this.editingId
          ? 'Cập nhật nhân viên thất bại.'
          : 'Thêm nhân viên thất bại.')
    });
  }

  edit(emp: Employee) {
    this.editingId = emp.id || null;
    this.form = { name: emp.name, role: emp.role, phone: emp.phone, salary: emp.salary };
  }

  remove(id?: string) {
    if (!id) return;
    this.service.delete(id).subscribe({
      next: () => this.load(),
      error: () => (this.errorMsg = 'Xóa nhân viên thất bại.')
    });
  }

  reset() {
    this.editingId = null;
    this.form = { name: '', role: '', phone: '', salary: 0 };
  }

  searchText = '';

get filteredEmployees(): Employee[] {
  const keyword = this.searchText.trim().toLowerCase();
  if (!keyword) {
    return this.employees;
  }
  return this.employees.filter(emp =>
    emp.name.toLowerCase().includes(keyword) ||
    emp.role.toLowerCase().includes(keyword) ||
    emp.phone.toLowerCase().includes(keyword)
  );
}
}