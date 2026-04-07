import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, FormsModule],
  templateUrl: './signup.component.html',
  styleUrl: './signup.component.css'
})
export class SignupComponent {

  // constructor (private _)


  register = new FormGroup({
    // value should match backend variables name
    Uname: new FormControl(null, [Validators.required, Validators.minLength(3), Validators.maxLength(10)]),  //('defulte value', '')
    age: new FormControl(null, [Validators.min(13), Validators.max(50), Validators.required]),
    email : new FormControl(null, [Validators.required, Validators.email]),
    password: new FormControl(null ,[Validators.required])
  });

  Fname = '';
  Lname = '';
  Uname = '';
  email = '';
  age: number | null = null;
  password = '';
  profileImage: File | null = null;

  constructor(private http: HttpClient, private router: Router) {}

  onFileChange(event: any) {
    this.profileImage = event.target.files[0];
  }

  onSignup() {
    const formData = new FormData();
    formData.append('Uname', this.Uname);
    formData.append('email', this.email);
    formData.append('password', this.password);
    formData.append('Fname', this.Fname);
    formData.append('Lname', this.Lname);
    if (this.profileImage) {
      formData.append('profilePic', this.profileImage);
    }
    formData.append('age', String(this.age));

    this.http.post('http://localhost:3000/api/users/register', formData).subscribe({
      next: (res: any) => {
        alert('Signup successful!');
        this.router.navigate(['/login']);
      },
      error: err => {
        alert('Signup failed!');
      }
    });
  }

  sendData(){
    console.log(this.register)
  }

}
