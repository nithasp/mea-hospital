import { formatLocalDateTime } from '@shared/functions';
import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { formatTime, getCurrentLocalDateTime, getCurrentLocalTime, parseDate } from "@shared/functions/date.functions";

import { ConsultSameVisitViewModel } from "../view/consult-same-visit.view";
import { DATETIME_DISPLAY_FORMAT } from '@shared/constants/date-time';

interface IUpdatedAtInfo {
  updated_by: string | null; 
  updated_at: string | null;
}

interface IConsultSameVisitForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
	consult_transfer_admit_type: FormControl<number | null> | number | null;
	consult_transfer_admit_type_name: FormControl<string | null> | string | null;
	consultation_type: FormControl<number | null> | number | null;
	consultation_type_name: FormControl<string | null> | string | null;
	institution_uuid: FormControl<string | null> | string | null;
	institution_name: FormControl<string | null> | string | null;
	department_uuid: FormControl<string | null> | string | null;
	department_name: FormControl<string | null> | string | null;
	nurse_station_uuid: FormControl<string | null> | string | null;
	nurse_station_name: FormControl<string | null> | string | null;
	doctor_uuid: FormControl<string | null> | string | null;
	doctor_name: FormControl<string | null> | string | null;
	doctor_organization_id: FormControl<string | null> | string | null;
	primary_doctor_uuid: FormControl<string | null> | string | null;
	secondary_doctor_uuid: FormControl<string | null> | string | null;
	date: FormControl<string | null> | string | null;
	time: FormControl<string | null> | string | null;

	station_contact_number: FormControl<string | null> | string | null;
	appointment_source: FormControl<number | null> | number | null;
	lead_source: FormControl<number | null> | number | null;
	lead_source_name: FormControl<string | null> | string | null;
	appointment_source_name: FormControl<string | null> | string | null;
	priority_type: FormControl<number | null> | number | null;
	priority_type_name: FormControl<string | null> | string | null;
	primary_doctor_note: FormControl<string | null> | string | null;
	primary_doctor_note_updated_info: FormControl<IUpdatedAtInfo | null> | IUpdatedAtInfo | null;
	doctor_note: FormControl<string | null> | string | null;
	doctor_note_updated_info: FormControl<IUpdatedAtInfo | null> | IUpdatedAtInfo | null;
	consult_physical_therapist: FormControl<string | boolean | null> | string | boolean | null;
	physical_therapist_reason: FormControl<number | null> | number | null;
	physical_therapist_reason_name: FormControl<string | null> | string | null;
}

export class ConsultSameVisitForm implements IConsultSameVisitForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
	consult_transfer_admit_type = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	consult_transfer_admit_type_name = new FormControl<string | null>(null);
	consultation_type = new FormControl<number | null>(null, { validators: [Validators.required], nonNullable: true });
	consultation_type_name = new FormControl<string | null>(null);
	department_uuid = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	department_name = new FormControl<string | null>(null);
	institution_uuid = new FormControl<string | null>(null);
	institution_name = new FormControl<string | null>(null);
	nurse_station_uuid = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	nurse_station_name = new FormControl<string | null>(null);
	doctor_uuid = new FormControl<string | null>(null);
	doctor_name = new FormControl<string | null>(null);
	doctor_organization_id = new FormControl<string | null>(null);
	primary_doctor_uuid = new FormControl<string | null>(null);
	secondary_doctor_uuid = new FormControl<string | null>(null);
	date = new FormControl<string | null>(getCurrentLocalDateTime());
	time = new FormControl<string | null>(getCurrentLocalTime("hh:mm A"));

	station_contact_number = new FormControl<string | null>(null);
	appointment_source = new FormControl<number | null>(null);
	lead_source = new FormControl<number | null>(null);
	lead_source_name = new FormControl<string | null>(null);
	appointment_source_name = new FormControl<string | null>(null);
	priority_type = new FormControl<number | null>(null);
	priority_type_name = new FormControl<string | null>(null);
	primary_doctor_note = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	primary_doctor_note_updated_info = new FormControl<IUpdatedAtInfo | null>(null);
	doctor_note = new FormControl<string | null>(null);
	doctor_note_updated_info = new FormControl<IUpdatedAtInfo | null>(null);
	consult_physical_therapist = new FormControl<string | boolean | null>(null);
	physical_therapist_reason = new FormControl<number | null>(null);
	physical_therapist_reason_name = new FormControl<string | null>(null);
	previous_doctor_name =  new FormControl<string | null>(null) 

}

export class ConsultSameVisitFormModel {
	id: number;
	is_active: number;
	consult_transfer_admit_type: number;
	consult_transfer_admit_type_name: string;
	consultation_type: number;
	consultation_type_name: string;
	department_uuid: string;
	department_name: string;
	institution_uuid: string | null;
	institution_name: string | null;
	nurse_station_uuid: string;
	nurse_station_name: string;
	doctor_uuid: string;
	doctor_name: string;
	doctor_organization_id: string;
  primary_doctor_uuid: string | null;
  secondary_doctor_uuid: string | null;
	date: string;
	time: string;

	station_contact_number: string;
	appointment_source: number;
	lead_source: number;
	lead_source_name: string;
	appointment_source_name: string;

	priority_type_name: string;

	priority_type: number;
	primary_doctor_note: string | null;
  primary_doctor_note_updated_info: IUpdatedAtInfo | null;
	doctor_note: string | null;
  doctor_note_updated_info: IUpdatedAtInfo | null;
	consult_physical_therapist: string | boolean;
	physical_therapist_reason: number;
	physical_therapist_reason_name: string;
	previous_doctor_name:string;

	static mapFromViewModel(viewData: ConsultSameVisitViewModel): ConsultSameVisitFormModel {
		const formData = new ConsultSameVisitFormModel();
		formData.id = viewData.id;
		formData.is_active = viewData.is_active;
		formData.consult_transfer_admit_type = viewData.consult_transfer_admit_type;
		formData.consult_transfer_admit_type_name =
			viewData.consult_transfer_admit_type_obj?.name ?? viewData.consult_transfer_admit_type_name;
		formData.consultation_type = viewData.consultation_type;
		formData.consultation_type_name = viewData.consultation_type_obj?.name ?? viewData.consultation_type_name;
		formData.department_uuid = viewData.department_uuid;
		formData.department_name = viewData.department_name;
		formData.institution_uuid = viewData.institution_uuid;
		formData.institution_name = viewData.institution_name;
		formData.nurse_station_uuid = viewData.nurse_station_uuid;
		formData.nurse_station_name = viewData.nurse_station_name;
		formData.doctor_uuid = viewData.doctor_uuid;
		formData.doctor_name = viewData.doctor_name;
		formData.doctor_organization_id = viewData.doctor_organization_id;
    formData.primary_doctor_uuid = viewData.primary_doctor_uuid;
    formData.secondary_doctor_uuid = viewData.secondary_doctor_uuid;
		formData.date = parseDate(viewData.date, "DD-MM-YYYY", "YYYY-MM-DD");
		formData.time = formatTime(viewData.time);

		formData.station_contact_number = viewData.station_contact_number;
		formData.appointment_source = viewData.appointment_source;
		formData.lead_source = viewData.lead_source;
		formData.lead_source_name = viewData.lead_source_name;
		formData.appointment_source_name = viewData.appointment_source_name;

		formData.priority_type = viewData.priority_type;
		formData.priority_type_name = viewData.priority_type_obj?.name ?? viewData.priority_type_name;
		formData.primary_doctor_note = viewData.primary_doctor_note_obj?.doctor_note ?? null;
    formData.primary_doctor_note_updated_info = viewData.primary_doctor_note_obj?.updated_at ? {
      updated_by: viewData.primary_doctor_note_obj.updated_by_name as string,
      updated_at: formatLocalDateTime(viewData.primary_doctor_note_obj.updated_at, DATETIME_DISPLAY_FORMAT) as string
    } : null;
		formData.doctor_note = viewData.doctor_name_obj?.doctor_note ?? null;
    formData.doctor_note_updated_info = viewData.doctor_name_obj?.updated_at ? {
      updated_by: viewData.doctor_name_obj.updated_by_name as string,
      updated_at: formatLocalDateTime(viewData.doctor_name_obj.updated_at, DATETIME_DISPLAY_FORMAT) as string
    } : null;
		formData.consult_physical_therapist = viewData.consult_physical_therapist;
		formData.physical_therapist_reason = viewData.physical_therapist_reason;
		formData.physical_therapist_reason_name = viewData.physical_therapist_reason_name;
		formData.previous_doctor_name=viewData.previous_doctor_name
		return formData;
	}
}

interface IConsultTransferFrom {
	consult_transfer_list: FormArray<FormGroup<ConsultSameVisitForm | null>> | ConsultSameVisitFormModel[] | null;
}

export class ConsultTransferFrom implements IConsultTransferFrom {
	consult_transfer_list = new FormArray<FormGroup<ConsultSameVisitForm | null>>([]);
}

export class ConsultTransferFromModel implements IConsultTransferFrom {
	consult_transfer_list: ConsultSameVisitFormModel[];

	static mapFromViewModel(viewData: { consult_transfer_list: ConsultSameVisitViewModel[] }): ConsultTransferFromModel {
		const formData = new ConsultTransferFromModel();

		formData.consult_transfer_list = viewData.consult_transfer_list.map(row =>
			ConsultSameVisitFormModel.mapFromViewModel(row)
		);

		return formData;
	}
}
