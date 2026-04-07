import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {

    logIn = new FormGroup({
      // value should match backend variables name
      email : new FormControl(null, [Validators.required, Validators.email]),
      password: new FormControl(null ,[Validators.required])
    });

    constructor(private http: HttpClient, private router: Router) {}

    sendData(){
      console.log(this.logIn.value)
    }

  identifier: string = '';
  password: string = '';


    onLogin() {
      this.http.post('http://localhost:3000/api/users/login', {
        email: this.identifier,      // or username, Uname, etc.
        password: this.password      // or Password
      }).subscribe({
        next: (res: any) => {
          localStorage.setItem('token', res.token);
          this.router.navigate(['/home']);
        },
        error: err => {
          console.log('Login error:', err);
          alert(`Login failed: ${err.error?.message || 'Invalid credentials'}`);
        }
      });
    }
}
