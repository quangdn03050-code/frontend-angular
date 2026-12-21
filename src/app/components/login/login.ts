import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {
  private authService = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  errorMessage = '';
  isLoading = false;

  async onLogin() {
    if (!this.email || !this.password) {
      this.errorMessage = 'Vui lòng nhập đầy đủ Email và Mật khẩu.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    try {
      await this.authService.login(this.email, this.password);
      this.router.navigate(['/products']);
    } catch (error: any) {
      this.errorMessage = 'Email hoặc mật khẩu không chính xác.';
      console.error(error);
    } finally {
      this.isLoading = false;
    }
  }
}