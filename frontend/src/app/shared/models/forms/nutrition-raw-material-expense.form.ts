import { FormControl, FormGroup, Validators } from "@angular/forms";

import { NutritionRawMaterialExpenseViewModel } from "../view/nutrition-raw-material-expense.view";
import { getCurrentLocalDateTime } from "@shared/functions";
import { DATE_PAYLOAD_FORMAT } from "@shared/constants/date-time";

interface INutritionRawMaterialExpenseForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
	date: FormControl<string | null> | string | null;
	in_patient_no: FormControl<number | null> | number | null;
	cost_per_person: FormControl<number | null> | number | null;
}

export class NutritionRawMaterialExpenseForm implements INutritionRawMaterialExpenseForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
	date = new FormControl<string | null>(getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT), [Validators.required]);
	in_patient_no = new FormControl<number | null>(null, [Validators.required]);
	cost_per_person = new FormControl<number | null>(null, [Validators.required]);
}

export class NutritionRawMaterialExpenseFormModel {
	id: number;
	is_active: number;
  date: string;
  in_patient_no: number;
  cost_per_person: number;

	static mapFromViewModel(viewData: NutritionRawMaterialExpenseViewModel): NutritionRawMaterialExpenseFormModel {
		const formData = new NutritionRawMaterialExpenseFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

    formData.date = viewData.date;
    formData.in_patient_no = viewData.in_patient_no;
    formData.cost_per_person = viewData.cost_per_person;

		return formData;
	}
}
