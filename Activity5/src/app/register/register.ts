import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class RegisterComponent implements OnInit {

  registerForm: FormGroup;

  complaintCategories = [
    'Infrastructure',
    'IT Services',
    'Staff Behavior',
    'Billing Concern',
    'Academic Concern',
    'Others'
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {

    this.registerForm = this.fb.group({
      username: [''],
      fullName: [''],
      email: [''],
      contactNumber: [''],
      address: [''],
      complaintCategory: [''],
      password: [''],
      confirmPassword: ['']
    });

  }

  ngOnInit() {}

  onSubmit() {

    let users: any[] = [];

    if (isPlatformBrowser(this.platformId)) {
      users = JSON.parse(localStorage.getItem('users') || '[]');
    }

    const formValue = this.registerForm.value || {};

    const emailExists = users.some((u: any) =>
      u.email === formValue.email
    );

    if (emailExists) {
      alert('Email already registered!');
      return;
    }

    const newUser = {
      id: Date.now(),
      username: formValue.username || '',
      fullName: formValue.fullName || '',
      email: formValue.email || '',
      contactNumber: formValue.contactNumber || '',
      address: formValue.address || '',
      password: formValue.password || '',
      complaintCategory: formValue.complaintCategory || '',
      role: 'user'
    };

    users.push(newUser);

    localStorage.setItem('users', JSON.stringify(users));

    alert('Registration successful!');

    this.registerForm.reset();
  }

}