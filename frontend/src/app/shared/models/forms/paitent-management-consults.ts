import { FormControl, Validators } from "@angular/forms";
import { getCurrentLocalDateTime } from "@shared/functions";

interface PatientManagementConsults {
	patient_admission_ids: FormControl<number | null> | number | null;
	department_uuid: FormControl<string | null> | string | null;
	department_name: FormControl<string | null> | string | null;
	station_uuid: FormControl<string | null> | string | null;
	station_name: FormControl<string | null> | string | null;
	doctor_uuid: FormControl<string | null> | string | null;
	doctor_name: FormControl<string | null> | string | null;
	start_date: FormControl<Date | null> | Date | null;
	start_time: FormControl<string | null> | string | null;
	consultation_to: FormControl<string | null> | string | null;
	consultation_type: FormControl<string | null> | string | null;
	primary_consult_note: FormControl<string | null> | string | null;
	consult_physical_therapist: FormControl<boolean | null> | boolean | null;
	consult_physical_therapist_reason_id: FormControl<string | null> | string | null;
	consult_physical_therapist_reason: FormControl<string | null> | string | null;
	other_consult_note: FormControl<string | null> | string | null;
}

export class PatientManagementConsultsForm implements PatientManagementConsults {
	patient_admission_ids = new FormControl<number | null>(null);
	department_uuid = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	department_name = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	station_uuid = new FormControl<string | null>(null);
	station_name = new FormControl<string | null>(null);
	doctor_uuid = new FormControl<string | null>(null);
	doctor_name = new FormControl<string | null>(null);
    start_date = new FormControl<Date | null>(new Date(getCurrentLocalDateTime('YYYY-MM-DD')), { validators: [Validators.required], nonNullable: true });
    start_time = new FormControl<string | null>(getCurrentLocalDateTime('HH:mm'), { validators: [Validators.required], nonNullable: true });
	consultation_to = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	consultation_type = new FormControl<string | null>(null);
	priority_type = new FormControl<string | null>(null);
	primary_consult_note = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	consult_physical_therapist = new FormControl<boolean | null>(false);
	consult_physical_therapist_reason_id = new FormControl<string | null>(null);
	consult_physical_therapist_reason = new FormControl<string | null>(null);
	other_consult_note = new FormControl<string | null>(null);
}

export class PatientManagementConsultsFormModel implements PatientManagementConsults {
	patient_admission_ids: number;
	department_uuid: string;
	department_name: string;
	station_uuid: string;
	station_name: string;
	doctor_uuid: string;
	doctor_name: string;
	start_date: Date;
	start_time: string;
	consultation_to: string;
	consultation_type: string;
	primary_consult_note: string;
	consult_physical_therapist: boolean;
	consult_physical_therapist_reason: string;
	consult_physical_therapist_reason_id: string;
	other_consult_note: string;

	static mapFromViewModel(viewData: any): PatientManagementConsultsFormModel {
		const formData = new PatientManagementConsultsFormModel();

		// formData.sequence = viewData.sequence;
		formData.primary_consult_note = viewData.primary_consult_note;
		formData.other_consult_note = viewData.other_consult_note;

		return formData;
	}
}
