import { FormControl } from "@angular/forms";

interface ISystematicForm {
	title: FormControl<string | null> | string | null;
	isNormal: FormControl<boolean> | boolean;
	isAbNormal: FormControl<boolean> | boolean;
	isNA: FormControl<boolean> | boolean;
	abnormalNote: FormControl<string | null> | string | null;
}

export class SystematicFormModel implements ISystematicForm {
	title = new FormControl<string | null>(null);
	isNormal = new FormControl<boolean>(false, { nonNullable: true });
	isAbNormal = new FormControl<boolean>(false, { nonNullable: true });
	isNA = new FormControl<boolean>(false, { nonNullable: true });
	abnormalNote = new FormControl<string | null>(null);
}

export class SystematicFormDataModel implements ISystematicForm {
	title: string;
	isNormal: boolean;
	isAbNormal: boolean;
	isNA: boolean;
	abnormalNote: string;
}
