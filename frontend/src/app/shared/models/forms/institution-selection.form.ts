import { FormControl } from "@angular/forms";

export interface IInstitutionSelectionForm {
	institution: string | null | FormControl<string | null>;
	department: string | null | FormControl<string | null>;
	nurseStation: string | null | FormControl<string | null>;
	queueSlot: number | null | FormControl<number | null>;
	stationQueueIdUlid: string | null | FormControl<string | null>;
}

export class InstitutionSelectionForm implements IInstitutionSelectionForm {
	department = new FormControl<string | null>(null);
	institution = new FormControl<string | null>(null);
	nurseStation = new FormControl<string | null>(null);
	queueSlot = new FormControl<number | null>(null);
	stationQueueIdUlid = new FormControl<string | null>(null);
}

export class InstitutionSelectionFormModel implements IInstitutionSelectionForm {
	department: string | null;
	institution: string | null;
	nurseStation: string | null;
	queueSlot: number | null;
	stationQueueIdUlid: string | null;
}
