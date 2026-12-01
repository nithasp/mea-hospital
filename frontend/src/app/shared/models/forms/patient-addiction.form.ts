import { FormControl } from "@angular/forms";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { PatientAddictionView } from "@shared/models/view/patient-addiction-view";

interface IPatientAddictionForm {
	idInt: FormControl<string | null> | string | null;
	addictionType: FormControl<string | null> | string | null;
	addictionTypeId: FormControl<number | null> | number | null;
	title: FormControl<string | null> | string | null;
	addictionFrequency: FormControl<string | null> | string | null;
	addictionFrequencyId: FormControl<number | null> | number | null;
	durationInYears: FormControl<number | null> | number | null;
	note: FormControl<string | null> | string | null;
	recordVersion?: FormControl<number | null> | number;
}

export class PatientAddictionForm implements IPatientAddictionForm {
	idInt = new FormControl<string | null>(null);
	addictionType = new FormControl<string | null>(null);
	addictionTypeId = new FormControl<number | null>(null);
	title = new FormControl<string | null>(null);
	addictionFrequency = new FormControl<string | null>(null);
	addictionFrequencyId = new FormControl<number | null>(null);
	durationInYears = new FormControl<number | null>(null);
	note = new FormControl<string | null>(null);
	recordVersion = new FormControl<number | null>(null);
}

export class PatientAddictionFormModel implements IPatientAddictionForm {
	idInt: string | null;
	addictionType: string | null;
	addictionTypeId: number | null;
	title: string | null;
	addictionFrequency: string | null;
	addictionFrequencyId: number | null;
	durationInYears: number | null;
	note: string | null;
	recordVersion?: number;
	updatedAt: string;
	updatedBy: IRecordedBy;

	static mapFromViewModel(viewData: PatientAddictionView): PatientAddictionFormModel {
		const formData = new PatientAddictionFormModel();
		formData.idInt = viewData.idInt;
		formData.addictionType = viewData.addictionType?.label;
		formData.addictionTypeId = viewData.addictionType?.idInt;
		formData.title = viewData.addictionName;
		formData.addictionFrequency = viewData.addictionFrequency?.label;
		formData.addictionFrequencyId = viewData.addictionFrequency?.idInt;
		formData.durationInYears = viewData.durationInYears;
		formData.note = viewData.note;
		formData.recordVersion = viewData.recordVersion;
		formData.updatedAt = viewData.updatedAt;
		formData.updatedBy = viewData.updatedBy;

		return formData;
	}
}
