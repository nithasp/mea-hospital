import { ValidatorFn, AbstractControl } from "@angular/forms";

export function oneDecimalValidator(): ValidatorFn {
  return (control: AbstractControl): { [key: string]: any } | null => {
    const value = control.value;
    if (value === null || value === undefined || value === '') {
      return null;
    }
    const regex = /^\d+(\.\d{1})?$/;
    if (!regex.test(value)) {
      return { 'oneDecimal': true };
    }
    return null;
  };
}

export function numberRangeValidator(min: number, max: number): ValidatorFn {
  return (control: AbstractControl): { [key: string]: any } | null => {
    const value = control.value;
    if (value === null || value === undefined || value === '') {
      return null;
    }
    if (isNaN(value)) {
      return { 'invalidNumber': true };
    }
    if (value < min || value > max) {
      return { 'invalidRange': true };
    }
    return null;
  };
}


export function digitLengthValidator(minLength: number, maxLength: number): ValidatorFn {
  return (control: AbstractControl): { [key: string]: any } | null => {
    const value = control.value;
    if (value === null || value === undefined || value === '') {
      return null;
    }
    const regex = new RegExp(`^\\d{${minLength},${maxLength}}$`);
    if (!regex.test(value)) {
      return { 'invalidLength': true };
    }
    return null;
  };

}


export function nonEqualValidator( number: number): ValidatorFn {
  return (control: AbstractControl): { [key: string]: any } | null => {
    const value = control.value;
    if (value === null || value === undefined || value === '') {
      return null;
    }
    if (isNaN(value)) {
      return { 'invalidNumber': true };
    }
    if (value == number) {
      return { 'invalidEqual': true };  
    }
    return null; 
  };
}

