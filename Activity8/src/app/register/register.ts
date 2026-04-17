import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PLATFORM_ID, Inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { UserService } from '../services/user';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})

export class RegisterComponent implements OnInit {

  registerForm: FormGroup;
  submitted = false;

  users: any[] = [];

  editMode = false;
  editingUserId: number | null = null;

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
    private userService: UserService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {

    this.registerForm = this.fb.group({

      username: ['', Validators.required],

      fullName: ['', [
        Validators.required,
        Validators.pattern(/^[A-Za-z\s]+$/)
      ]],

      email: ['', [Validators.required, Validators.email]],

      contactNumber: ['', [
        Validators.required,
        Validators.pattern(/^09\d{9}$/)
      ]],

      address: ['', Validators.required],

      complaintCategory: [''],

      password: ['', [
        Validators.required,
        Validators.minLength(6),
        Validators.pattern(/^(?=.*[A-Z])(?=.*\d).+$/)
      ]],

      confirmPassword: ['', Validators.required]

    }, {
      validators: this.passwordMatchValidator
    });

  }

  ngOnInit(){
    this.loadUsers();
  }

  /* LOAD USERS */

  loadUsers(){
    if (isPlatformBrowser(this.platformId)) {
      this.users = this.userService.getUsers();
    }
  }

  /* PASSWORD VALIDATOR */

  passwordMatchValidator(control: AbstractControl) {

    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword');

    if (!confirmPassword) return;

    if (password !== confirmPassword.value) {
      confirmPassword.setErrors({ mismatch: true });
    } else {
      confirmPassword.setErrors(null);
    }

  }

  get f() {
    return this.registerForm.controls;
  }

  /* REGISTER */

  onSubmit() {

    this.submitted = true;

    if (this.registerForm.invalid) return;

    const formValue = this.registerForm.value;

    const users = this.userService.getUsers();

    const emailExists = users.some((u: any) =>
      u.email === formValue.email
    );

    if (!this.editMode && emailExists) {
      alert('Email already registered!');
      return;
    }

    const userData = {

      id: this.editingUserId || Date.now(),
      username: formValue.username,
      fullName: formValue.fullName,
      email: formValue.email,
      contactNumber: formValue.contactNumber,
      address: formValue.address,
      password: formValue.password,
      complaintCategory: formValue.complaintCategory || '',
      role: 'user',
      status: 'Approved'

    };

    if (this.editMode) {

      this.userService.updateUser(userData);
      alert('User updated!');

    } else {

      this.userService.addUser(userData);
      alert('Registration successful!');

    }

    this.loadUsers();

    this.registerForm.reset();
    this.submitted = false;

    this.editMode = false;
    this.editingUserId = null;
  }

  /* EDIT USER */

  onEdit(user: any) {

    this.editMode = true;
    this.editingUserId = user.id;

    this.registerForm.patchValue({
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      contactNumber: user.contactNumber,
      address: user.address,
      complaintCategory: user.complaintCategory,
      password: user.password,
      confirmPassword: user.password
    });

  }

  /* DELETE USER */

  onDelete(id: number) {

    const confirmDelete = confirm('Are you sure you want to delete this user?');

    if (!confirmDelete) return;

    this.userService.deleteUser(id);

    this.loadUsers();
  }

}