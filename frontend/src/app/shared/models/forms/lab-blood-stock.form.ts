import { FormControl, Validators } from "@angular/forms";
import { ALPHA_NUMERIC_REGEXP } from "@shared/constants/regexp";
import { LabBloodStockViewModel } from "../view/lab-blood-stock.view";
import { parseDate } from "@shared/functions/date.functions";

interface ILabBloodStockForm {
	bag_no: FormControl<string | null> | string | null;
	bag_type: FormControl<number | null> | number | null;
	blood_type: FormControl<number | null> | number | null;
	blood_group: FormControl<number | null> | number | null;
	blood_rh_factor: FormControl<number | null> | number | null;
	collected_date: FormControl<string | null> | string | null;
	expiry_date: FormControl<string | null> | string | null;
	stock_note: FormControl<string | null> | string | null;
	stock_status: FormControl<string | null> | string | null;
}

export class LabBloodStockForm implements ILabBloodStockForm {
	bag_no = new FormControl<string | null>(null, {
		validators: [Validators.required, Validators.pattern(ALPHA_NUMERIC_REGEXP)],
		nonNullable: true
	});
	bag_type = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	blood_type = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	blood_group = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	blood_rh_factor = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	collected_date = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	expiry_date = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	stock_note = new FormControl<string | null>(null);
	stock_status = new FormControl<string | null>(null);
}

export class LabBloodStockFormModal implements ILabBloodStockForm {
	bag_no: string;
	bag_type: number;
	blood_type: number;
	blood_group: number;
	blood_rh_factor: number;
	collected_date: string;
	expiry_date: string;
	stock_note: string;
	stock_status: string;

	static mapFromViewModel(viewData: LabBloodStockViewModel): LabBloodStockFormModal {
		let formData: LabBloodStockFormModal = new LabBloodStockFormModal();
		formData.bag_no = viewData.bag_no;
		formData.bag_type = viewData.bag_type.id;
		formData.blood_type = viewData.blood_type.id;
		formData.blood_group = viewData.blood_group.id;
		formData.blood_rh_factor = viewData.blood_rh_factor.id;
		formData.collected_date = parseDate(viewData.collected_date, "DD-MM-YYYY", "YYYY-MM-DD");
		formData.expiry_date = parseDate(viewData.expiry_date, "DD-MM-YYYY", "YYYY-MM-DD");
		formData.stock_note = viewData.stock_note;
		formData.stock_status = viewData.stock_status;

		return formData as LabBloodStockFormModal;
	}
}
