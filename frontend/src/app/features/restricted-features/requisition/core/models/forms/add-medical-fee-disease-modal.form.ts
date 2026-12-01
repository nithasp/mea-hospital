import { FormControl, Validators } from "@angular/forms";

import { IRequisition } from "../../interfaces/http/IRequisition";

interface IAddMedicalFeeDiseaseModalForm {
	disease_id: FormControl<number | null> | number | null;
	disease_code: FormControl<string | null> | string | null;
	disease_name: FormControl<string | null> | string | null;
	amount: FormControl<number | null> | number | null;
}

export class AddMedicalFeeDiseaseModalForm implements IAddMedicalFeeDiseaseModalForm {
	disease_id = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	disease_code = new FormControl<string | null>(null);
	disease_name = new FormControl<string | null>(null);
	amount = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
}

export class AddMedicalFeeDiseaseModalFormModel implements IAddMedicalFeeDiseaseModalForm {
	disease_id: number;
	disease_code: string;
	disease_name: string;
	amount: number;
	static mapFromViewModel(viewData: IRequisition): AddMedicalFeeDiseaseModalFormModel {
		const formData = new AddMedicalFeeDiseaseModalFormModel();
		formData.disease_id = viewData.disease_id;
		formData.disease_code = viewData.disease_code;
		formData.disease_name = viewData.disease_name;
		formData.amount = viewData.amount;
		return formData;
	}
}
