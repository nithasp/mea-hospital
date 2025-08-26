import { FormControl, Validators } from "@angular/forms";
import { IDateRange } from "@shared/models/interfaces/base/IBase";

import { IReferral } from "../../interfaces/http/IReferral";

interface IReferralForm {
	referral_type: FormControl<number | null> | number | null;
	forwarding_person: FormControl<number | null> | number | null;
	relationships: FormControl<number | null> | number | null;
	actual_paid: FormControl<boolean | null> | boolean;
	forwarding_number: FormControl<string | null> | string;
	issue_date: FormControl<string | null> | string;
	patient_type: FormControl<number | null> | number | null;
	hospital_type: FormControl<number | null> | number | null;
	hospital_type_text: FormControl<string | null> | string;
	hospital_id: FormControl<number | null> | number | null;
	reason: FormControl<string | null> | string;
	amount: FormControl<number | null> | number;
	dateRange: FormControl<IDateRange | null> | IDateRange | null;
	installments: FormControl<number | null> | number;
	reason_installment: FormControl<string | null> | string | null;

	admitted_date: FormControl<string | null> | string;
	discharged_date: FormControl<string | null> | string | null;
}

export class ReferralForm implements IReferralForm {
	referral_type = new FormControl<number | null>(null);
	forwarding_person = new FormControl<number | null>(null);
	relationships = new FormControl<number | null>(null);
	actual_paid = new FormControl<boolean | null>(true);
	forwarding_number = new FormControl<string | null>(null);
	issue_date = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	patient_type = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	hospital_type = new FormControl<number | null>(null);
	hospital_type_text = new FormControl<string | null>(null);
	hospital_id = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	reason = new FormControl<string | null>(null);
	amount = new FormControl<number>(0);
	dateRange = new FormControl<IDateRange | null>(null);
	installments = new FormControl<number>(0);
	reason_installment = new FormControl<string | null>(null);
	admitted_date = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	discharged_date = new FormControl<string | null>(null);
}

export class ReferralFormModel implements IReferralForm {
	referral_type: number;
	forwarding_person: number;
	relationships: number;
	actual_paid: boolean;
	forwarding_number: string;
	issue_date: string;
	patient_type: number;
	hospital_type: number;
	hospital_type_text: string;
	hospital_id: number;
	hospital_name: string;
	reason: string;
	amount: number;
	dateRange: IDateRange;
	installments: number;
	reason_installment: string;

	admitted_date: string;
	discharged_date: string;

	static mapFromViewModel(viewData: IReferral): ReferralFormModel {
		const formData = new ReferralFormModel();
		viewData.referral_type = formData.referral_type;
		viewData.forwarding_person = formData.forwarding_person;
		viewData.relationships = formData.relationships;
		viewData.actual_paid = formData.actual_paid ? 1 : 0;
		viewData.forwarding_number = formData.forwarding_number;
		viewData.issue_date = formData.issue_date;
		viewData.patient_type = formData.patient_type;
		viewData.hospital_type = formData.hospital_type;
		viewData.hospital_type_text = formData.hospital_type_text;
		viewData.hospital_name = formData.hospital_name;
		viewData.reason = formData.reason;
		viewData.amount = formData.amount;
		viewData.dateRange = formData.dateRange;
		viewData.admitted_date = formData.admitted_date;
		viewData.discharged_date = formData.discharged_date;

		viewData.installments = formData.installments ? 1 : 0;
		viewData.reason_installment = formData.reason_installment;

		return formData;
	}
}
