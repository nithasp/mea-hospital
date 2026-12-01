import { FormControl, Validators } from "@angular/forms";

interface ILoginForm {
	username: FormControl<string> | string;
	password: FormControl<string> | string;
}

export class LoginForm implements ILoginForm {
	username = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	password = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
}

export class LoginFormModel implements ILoginForm {
	username: string;
	password: string;
}
