import { FormControl, Validators } from "@angular/forms";

import { ExpenseViewModel } from "../views/expense.view";

interface IExpenseForm {
	total_date: FormControl<number | null> | number | null;
	hospital_id: FormControl<number | null> | number | null;
	hospital_name: FormControl<string | null> | string | null;
	amount: FormControl<number | null> | number | null;
	future_amount: FormControl<number | null> | number | null;
	detail: FormControl<string | null> | string | null;
	// dateRange: FormControl<IDateRange | null> | IDateRange | null;
	admitted_date: FormControl<string | null> | string | null;
	discharged_date: FormControl<string | null> | string | null;
}

export class ExpenseForm implements IExpenseForm {
	total_date = new FormControl<number | null>(null);
	hospital_id = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	hospital_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	amount = new FormControl<number | null>(null);
	future_amount = new FormControl<number | null>(null);
	detail = new FormControl<string | null>(null);
	// dateRange = new FormControl<IDateRange | null>(null, {
	// 	validators: [Validators.required]
	// });

	admitted_date = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});

	discharged_date = new FormControl<string | null>(null);
}

export class ExpenseFormModel implements IExpenseForm {
	total_date: number;
	hospital_id: number;
	hospital_name: string;
	amount: number;
	future_amount: number;
	detail: string;
	// dateRange: IDateRange;
	admitted_date: string;
	discharged_date: string;

	static mapFromViewModel(viewData: ExpenseViewModel): ExpenseFormModel {
		const formData = new ExpenseFormModel();
		formData.total_date = viewData.total_date;
		formData.hospital_id = viewData.hospital_id;
		formData.hospital_name = viewData.hospital_name;
		formData.amount = viewData.amount;
		formData.future_amount = viewData.future_amount;
		formData.detail = viewData.detail;
		// formData.dateRange = viewData.dateRange;
		formData.admitted_date = viewData.admitted_date;
		formData.discharged_date = viewData.discharged_date;
		return formData;
	}
}
