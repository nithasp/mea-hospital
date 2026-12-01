import { FormControl } from "@angular/forms";

import { AdmissionCenterBookBedViewModel } from "../view/admission-center-book-bed.view";

interface IAdmissionCenterBookbedForm {
	bed_id: FormControl<number | null> | number | null;
	note: FormControl<string | null> | string | null;
}

export class AdmissionCenterBookbedForm implements IAdmissionCenterBookbedForm {
	bed_id = new FormControl<number | null>(null);
	note = new FormControl<string | null>(null);
}

export class AdmissionCenterBookbedFormModel {
	bed_id: number;
	note: string;

	static mapFromViewModel(viewData: AdmissionCenterBookBedViewModel): AdmissionCenterBookbedFormModel {
		const formData = new AdmissionCenterBookbedFormModel();

		formData.bed_id = viewData.id;
		formData.note = viewData.note;

		return formData;
	}
}
