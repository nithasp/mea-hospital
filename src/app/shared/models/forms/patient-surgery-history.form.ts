import { FormControl } from "@angular/forms";
import { formatDate, getMonthFromNumber } from "@shared/functions/date.functions";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { PatientSurgeryHistoryView } from "@shared/models/view/patient-surgery-history-view";

interface IPatientSurgeryHistoryForm {
	idInt: FormControl<string | null> | string | null;
	title: FormControl<string | null> | string | null;
	month: FormControl<string | null> | string | null;
	year: FormControl<string | null> | string | null;
	recordVersion?: FormControl<number | null> | number;
}

export class PatientSurgeryHistoryForm implements IPatientSurgeryHistoryForm {
	idInt = new FormControl<string | null>(null);
	title = new FormControl<string | null>(null);
	month = new FormControl<string | null>(null);
	year = new FormControl<string | null>(null);
	recordVersion = new FormControl<number | null>(null);
}

export class PatientSurgeryHistoryFormModel implements IPatientSurgeryHistoryForm {
	idInt: string | null;
	title: string | null;
	month: string | null;
	year: string | null;
	updatedAt: string;
	updatedBy: IRecordedBy;
	recordVersion?: number;

	static mapFromViewModel(viewData: PatientSurgeryHistoryView): PatientSurgeryHistoryFormModel {
		const formData = new PatientSurgeryHistoryFormModel();

		formData.idInt = viewData.idInt;
		formData.title = viewData.title;
		formData.updatedAt = viewData.updatedAt;
		formData.updatedBy = viewData.updatedBy;
		formData.month = viewData.month ? getMonthFromNumber(viewData?.month) : null;
		formData.year = viewData.year ? formatDate(viewData.year?.toString(), "YYYY") : null;

		formData.recordVersion = viewData.recordVersion;

		return formData;
	}
}
