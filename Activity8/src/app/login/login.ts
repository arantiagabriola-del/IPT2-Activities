import { Component, Inject, PLATFORM_ID, OnInit } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { UserService } from '../services/user';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})

export class Login implements OnInit {

  loginForm: FormGroup;
  message = '';
  submitted = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private userService: UserService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {

    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });

  }

  /* RUN AFTER COMPONENT LOADS */

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.createDefaultAdmin();
    }
  }

  /* CREATE DEFAULT ADMIN */

  createDefaultAdmin() {

    const users = this.userService.getUsers();

    const adminExists = users.some(
      (u: any) => u.email === 'admin@complaint.com'
    );

    if (!adminExists) {

      const defaultAdmin = {
        id: 1,
        username: 'admin',
        fullName: 'System Administrator',
        email: 'admin@complaint.com',
        contactNumber: '09123456789',
        address: 'System Office',
        password: 'admin123',
        complaintCategory: '',
        role: 'admin',
        status: 'Approved'
      };

      this.userService.addUser(defaultAdmin);

      console.log("Admin created:", defaultAdmin);
    }

  }

  /* LOGIN */

  onSubmit() {

    this.submitted = true;

    if (this.loginForm.invalid) {
      this.message = 'Please enter email and password.';
      return;
    }

    const { email, password } = this.loginForm.value;

    const users = this.userService.getUsers();

    const foundUser = users.find(
      (u: any) =>
        u.email.toLowerCase() === email.toLowerCase() &&
        u.password === password
    );

    if (!foundUser) {
      this.message = 'Invalid email or password.';
      return;
    }

    /* SAVE SESSION */

    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('loggedInUser', JSON.stringify(foundUser));
    }

    /* REDIRECT */

    if (foundUser.role === 'admin') {
      this.router.navigate(['/admin']);
    } else {
      this.router.navigate(['/dashboard']);
    }

  }

}