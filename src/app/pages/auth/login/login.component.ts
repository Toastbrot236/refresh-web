import { Component, signal } from '@angular/core';
import {faEnvelope, faKey} from '@fortawesome/free-solid-svg-icons';
import {PageTitleComponent} from "../../../components/ui/text/page-title.component";
import {TextboxComponent} from "../../../components/ui/form/textbox.component";
import {sha512Async} from "../../../helpers/crypto";
import { form, required, email, FieldTree } from '@angular/forms/signals';
import {AuthenticationService} from "../../../api/authentication.service";
import { DividerComponent } from '../../../components/ui/divider.component';
import { ButtonComponent } from '../../../components/ui/form/button.component';


interface LoginFormInput {
  emailAddress: string,
  passwordClear: string,
}

@Component({
    selector: 'app-login',
    imports: [
        PageTitleComponent,
        TextboxComponent,
        DividerComponent,
        ButtonComponent
    ],
    templateUrl: './login.component.html'
})
export class LoginComponent {
  inputs = signal<LoginFormInput>({
    emailAddress: '',
    passwordClear: '',
  });

  form: FieldTree<LoginFormInput, string | number, "writable"> = form(this.inputs, (f) => {
    required(f.emailAddress, { message: 'Email is required' });
    email(f.emailAddress, { message: 'Please enter a valid email' });
    required(f.passwordClear, { message: 'Password is required' });
  });
  
  constructor(private auth: AuthenticationService) {}

  submit() {
    console.log("Login submit() called");

    if (this.form().valid()) {
      console.log("valid login form inputs: " + this.inputs());
    }

    console.log("login email: " + this.form.emailAddress().value());
    console.log("login pass: " + this.form.passwordClear().value());

    /*
    const emailAddress: string = this.loginForm.emailAddress.
    const password: string = this.form.controls.password.getRawValue();
    
    sha512Async(password).then(passwordSha512 => {
      this.auth.LogIn(emailAddress, passwordSha512, true);
    })
      */
  }

  protected readonly faEnvelope = faEnvelope;
  protected readonly faKey = faKey;
}