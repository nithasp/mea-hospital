import { FormControl, Validators } from "@angular/forms";

interface ICreateNewVitalSignModalForm {
	title: FormControl<string | null>;
	unit: FormControl<string | null>;
}

export interface ICreateNewVitalSignModalFormValue {
	title: string | null;
	unit: string | null;
}

export class CreateNewVitalSignModalForm implements ICreateNewVitalSignModalForm {
	title = new FormControl<string | null>(null, Validators.required);
	unit = new FormControl<string | null>(null, Validators.required);
}
