import { FormControl, Validators } from "@angular/forms";

import { PatientOrderCheckHistoryViewModel } from "../view/patient-order-check-history.view";

interface IPatientOrderCheckHistoryForm {
	notify: FormControl<boolean | null> | boolean | null;
	notify_message: FormControl<string | null> | string | null;
	notify_type: FormControl<number | null> | number | null;
	order_date: FormControl<string | null> | string | null;
	alert_type: FormControl<string | null> | string | null;
	icon: FormControl<string | null> | string | null;
	title: FormControl<string | null> | string | null;
	additional_message: FormControl<string | null> | string | null;
	severity: FormControl<string | null> | string | null;
	order_reason: FormControl<string | null> | string | null;
}

export class PatientOrderCheckHistoryForm implements IPatientOrderCheckHistoryForm {
	notify = new FormControl<boolean | null>(null);
	notify_message = new FormControl<string | null>(null);
	notify_type = new FormControl<number | null>(null);
	order_date = new FormControl<string | null>(null);
	alert_type = new FormControl<string | null>(null);
	icon = new FormControl<string | null>(null);
	title = new FormControl<string | null>(null);
	additional_message = new FormControl<string | null>(null);
	severity = new FormControl<string | null>(null);
	order_reason = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
}

export class PatientOrderCheckHistoryFormModel {
	notify: boolean;
	notify_message: string;
	notify_type: number;
	order_date: string;
	alert_type?: string;
	icon?: string;
	title?: string;
	additional_message?: string;
	severity?: string;
	order_reason: string;

	static mapFromViewModel(viewData: PatientOrderCheckHistoryViewModel): PatientOrderCheckHistoryFormModel {
		const formData = new PatientOrderCheckHistoryFormModel();

		formData.notify = viewData.notify;
		formData.notify_message = viewData.notify_message;
		formData.notify_type = viewData.notify_type;
		formData.order_date = viewData.order_date;
		formData.alert_type = viewData.alert_type;
		formData.icon = "doctor";
		formData.title = "";
		formData.additional_message = "";
		formData.severity = "";
		formData.order_reason = viewData?.order_reason ?? "";

		return formData;
	}
}
