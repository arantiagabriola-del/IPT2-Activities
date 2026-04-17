import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

interface User {
  fullName: string;
  email: string;
  password: string;
  contactNumber?: string;
  complaintCategory?: string;
  status?: string;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class Login {

  loginForm: FormGroup;
  message = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {

    // ❌ REMOVED ADMIN CREATION

    this.loginForm = this.fb.group({
      email: [''],
      password: ['']
    });

  }

  onSubmit() {

    const formValue = this.loginForm.value || {};
    const email = formValue.email || '';
    const password = formValue.password || '';

    let users: User[] = [];

    // ✅ SAFE LOAD
    if (isPlatformBrowser(this.platformId)) {
      users = JSON.parse(localStorage.getItem('users') || '[]');
    }

    const foundUser = users.find(
      u => u.email === email && u.password === password
    );

    if (!foundUser) {
      this.message = 'Invalid email or password.';
      return;
    }

    // ✅ SAVE LOGGED USER
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('loggedInUser', JSON.stringify(foundUser));
    }

    // ✅ ALWAYS GO TO DASHBOARD
    this.router.navigate(['/dashboard']);

  }

}