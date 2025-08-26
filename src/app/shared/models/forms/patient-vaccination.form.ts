import { FormControl } from "@angular/forms";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { PatientVaccinationView } from "@shared/models/view/patient-vaccination-view";

interface IPatientVaccinationForm {
	idInt: FormControl<string | null> | string | null;
	id: FormControl<string | null> | string | null;
	vaccineName: FormControl<string | null> | string | null;
	batchNum: FormControl<string | null> | string | null;
	dose: FormControl<number | null> | number | null;
	vaccinationRoute: FormControl<string | null> | string | null;
	vaccinationRouteId: FormControl<number | null> | number | null;
	age: FormControl<number | null> | number | null;
	vaccinatedAt: FormControl<string | null> | string | null;
	vaccinationSource: FormControl<string | null> | string | null;
	vaccinationSourceId: FormControl<number | null> | number | null;
	vaccinatedBy: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	recordVersion?: FormControl<number | null> | number;
}

export class PatientVaccinationForm implements IPatientVaccinationForm {
	idInt = new FormControl<string | null>(null);
	id = new FormControl<string | null>(null);
	vaccineName = new FormControl<string | null>(null);
	batchNum = new FormControl<string | null>(null);
	dose = new FormControl<number | null>(null);
	vaccinationRoute = new FormControl<string | null>(null);
	vaccinationRouteId = new FormControl<number | null>(null);
	vaccinationSource = new FormControl<string | null>(null);
	vaccinationSourceId = new FormControl<number | null>(null);
	age = new FormControl<number | null>(null);
	vaccinatedAt = new FormControl<string | null>(null);
	vaccinatedBy = new FormControl<string | null>(null);
	note = new FormControl<string | null>(null);
	recordVersion = new FormControl<number | null>(null);
}

export class PatientVaccinationFormModel implements IPatientVaccinationForm {
	idInt: string | null;
	id: string | null;
	vaccineName: string | null;
	batchNum: string | null;
	dose: number | null;
	vaccinationRoute: string | null;
	vaccinationRouteId: number | null;
	vaccinationSource: string | null;
	vaccinationSourceId: number | null;
	age: number | null;
	vaccinatedAt: string | null;
	vaccinatedBy: string | null;
	note: string | null;
	updatedAt: string;
	updatedBy: IRecordedBy;
	recordVersion?: number;

	static mapFromViewModel(viewData: PatientVaccinationView): PatientVaccinationFormModel {
		const formData = new PatientVaccinationFormModel();
		formData.idInt = viewData.idInt;
		formData.id = viewData.id;
		formData.vaccineName = viewData.vaccineName;
		formData.batchNum = viewData.batchNum;
		formData.dose = viewData.dose;
		formData.vaccinationRoute = viewData.vaccinationRoute?.label;
		formData.vaccinationRouteId = viewData.vaccinationRoute?.idInt;
		formData.age = viewData.age;
		formData.vaccinatedAt = viewData.vaccinatedAt;
		formData.vaccinationSource = viewData.vaccinationSource?.label;
		formData.vaccinationSourceId = viewData.vaccinationSource?.idInt;
		formData.vaccinatedBy = viewData.vaccinatedBy;
		formData.note = viewData.note;
		formData.updatedAt = viewData.updatedAt;
		formData.updatedBy = viewData.updatedBy;
		formData.recordVersion = viewData.recordVersion;

		return formData;
	}
}
