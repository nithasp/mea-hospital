import { FormControl, Validators } from "@angular/forms";
import { formatDate, getMonthFromNumber } from "@shared/functions/date.functions";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { ChronicDiseaseViewModel } from "@shared/models/view/chronic-disease.view";

interface IPatientChronicDiseaseForm {
	idInt: FormControl<string | null> | string | null;
	id: FormControl<string | null> | string | null;
	title: FormControl<string | null> | string | null;
	month: FormControl<string | null> | string | null;
	year: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	recordVersion?: FormControl<number | null> | number;
}

export class PatientChronicDiseaseForm implements IPatientChronicDiseaseForm {
	idInt = new FormControl<string | null>(null);
	id = new FormControl<string | null>(null);
	title = new FormControl<string | null>(null, Validators.required);
	month = new FormControl<string | null>(null);
	year = new FormControl<string | null>(null);
	note = new FormControl<string | null>(null);
	recordVersion = new FormControl<number | null>(null);
}

export class PatientChronicDiseaseFormModel implements IPatientChronicDiseaseForm {
	idInt: string | null;
	id: string | null;
	title: string | null;
	month: string | null;
	year: string | null;
	note: string | null;
	recordVersion?: number;
	updatedAt: string;
	updatedBy: IRecordedBy;

	static mapFromViewModel(viewData: ChronicDiseaseViewModel): PatientChronicDiseaseFormModel {
		const formData = new PatientChronicDiseaseFormModel();
		formData.idInt = viewData.idInt;
		formData.id = viewData.id;
		formData.title = viewData.title;
		formData.month = viewData.month ? getMonthFromNumber(viewData?.month) : null;
		formData.year = viewData.year ? formatDate(viewData.year?.toString(), "YYYY") : null;
		formData.note = viewData.note;
		formData.updatedAt = viewData.updatedAt;
		formData.updatedBy = viewData.updatedBy;
		formData.recordVersion = viewData.recordVersion;

		return formData;
	}
}
