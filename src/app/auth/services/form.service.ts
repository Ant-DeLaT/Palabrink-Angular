import { Injectable, signal } from '@angular/core';
import { AbstractControl, FormGroup, ValidationErrors, ValidatorFn } from '@angular/forms';

@Injectable()
export class FormService {
  public isPasswordHidden = signal(true);
  public isVerifyHidden = signal(true);

  public tooltipText =
      'La contraseña debe seguir los siguientes requisitos:\n\n- Una letra mayúscula\n- Una letra minúscula\n- Un símbolo';

  public verifySamePassword(): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
      const password = group.get('password')?.value;
      const passwordVerify = group.get('password_verify')?.value;

      return password === passwordVerify ? null : { passwordsNotMatching: true };
    };
  }

  public invalid(formGroup: FormGroup, formControlName: string): ValidationErrors | null {
    const control = formGroup.get(formControlName);
    if (control?.invalid && control?.touched) return control!.errors;

    return null;
  }

  hidePassword() {
    this.isPasswordHidden.set(!this.isPasswordHidden());
  }
  hideVerify() {
    this.isVerifyHidden.set(!this.isVerifyHidden());
  }
}
