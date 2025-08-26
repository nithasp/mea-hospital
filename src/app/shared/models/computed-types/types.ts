import { FormGroup } from "@angular/forms";

export type NameDisplayType =
	| "fullName"
	| "patientFullName"
	| "fullNameWithInitialsEn"
	| "fullNameWithInitialsTh"
	| "firstLastWithInitials"
	| "firstLastName"
	| "firstName"
	| "imageInitials"
	| "middleName"
	| "lastName";

export type validatorFnType<T extends FormGroup> = () => {
	group: T;
	fields: Array<string>;
};
