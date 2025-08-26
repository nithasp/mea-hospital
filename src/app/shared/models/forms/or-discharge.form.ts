import { FormControl, Validators } from "@angular/forms";
import { getCurrentLocalTime } from "@shared/functions/date.functions";

interface IOrDischargeForm {
	or_id: FormControl<number | null> | number | null;
	transferred_to: FormControl<number | null> | number | null;
	transferred_to_details: FormControl<string | null> | string | null;
	o2_transfer: FormControl<string | null> | number | null;
	o2_transfer_therapy: FormControl<string | null> | number | null;
	o2_transfer_details: FormControl<string | null> | number | null;
	o2_transfer_therapy_details: FormControl<string | null> | string | null;
	discharged_staff_uuid: FormControl<string | null> | string | null;
	discharged_staff_full_name: FormControl<string | null> | string | null;
	discharged_organization_uuid: FormControl<string | null> | string | null;
	transfer_staff_uuid: FormControl<string | null> | string | null;
	transfer_staff_full_name: FormControl<string | null> | string | null;
	transfer_organization_uuid: FormControl<string | null> | string | null;
	attender_staff_uuid: FormControl<string | null> | string | null;
	attender_staff_full_name: FormControl<string | null> | string | null;
	attender_organization_uuid: FormControl<string | null> | string | null;
	end_time: FormControl<string | null> | string | null;
}

export class OrDischargeForm implements IOrDischargeForm {
	or_id = new FormControl<number | null>(null);
	transferred_to = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	transferred_to_details = new FormControl<string | null>(null, {
		nonNullable: true
	});
	o2_transfer = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	o2_transfer_therapy = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	o2_transfer_details = new FormControl<string | null>(null, {
		nonNullable: true
	});
	o2_transfer_therapy_details = new FormControl<string | null>(null, {
		nonNullable: true
	});
	discharged_staff_uuid = new FormControl<string | null>(null);
	discharged_staff_full_name = new FormControl<string | null>(null);
	discharged_organization_uuid = new FormControl<string | null>(null);
	transfer_staff_uuid = new FormControl<string | null>(null);
	transfer_staff_full_name = new FormControl<string | null>(null);
	transfer_organization_uuid = new FormControl<string | null>(null);
	attender_staff_uuid = new FormControl<string | null>(null);
	attender_staff_full_name = new FormControl<string | null>(null);
	attender_organization_uuid = new FormControl<string | null>(null);
	end_time = new FormControl<string | null>(getCurrentLocalTime("hh:mm A"));
}

export class OrDischargeFormModel implements IOrDischargeForm {
	or_id: number | null;
	transferred_to: number | null;
	transferred_to_details: string | null;
	o2_transfer: number | null;
	o2_transfer_therapy: number | null;
	o2_transfer_details: number | null;
	o2_transfer_therapy_details: string | null;
	discharged_staff_uuid: string | null;
	discharged_staff_full_name: string | null;
	discharged_organization_uuid: string | null;
	transfer_staff_uuid: string | null;
	transfer_staff_full_name: string | null;
	transfer_organization_uuid: string | null;
	attender_staff_uuid: string | null;
	attender_staff_full_name: string | null;
	attender_organization_uuid: string | null;
	end_time: string | null;
}
