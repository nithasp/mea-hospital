import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { parseDate } from "@shared/functions/date.functions";

import {
	ORAnesthetist,
	ORAnesType,
	ORCoSurgeon,
	OROtherDiagnosis,
	ORPreAdmissionDiagnosis,
	ORPrincipalDiagnosis,
  ORProcedureCode
} from "../interfaces/http/IORRequest";
import { IOrRoom } from "../interfaces/http/IOrRoom";
import { ORRequestViewModel } from "../view/or-request.view";

interface IORRequestForm {
	id: FormControl<number | null> | number | null;
	or_request_type: FormControl<number> | number;
	operation: FormControl<string | null> | string | null;
	surgery_category: FormControl<number | null> | number | null;
	surgery_subcategory: FormControl<number | null> | number | null;
	priority_status: FormControl<number | null> | number | null;
	preferred_date: FormControl<string | null> | string | null;
	preferred_time: FormControl<string | null> | string | null;
	approx_duration: FormControl<string | null> | string | null;

	patient_name: FormControl<string | null> | string | null;
	patient_id: FormControl<string | null> | string | null;
	patient_uuid: FormControl<string | null> | string | null;
	hospital_uuid: FormControl<string | null> | string | null;
	hospital_name: FormControl<string | null> | string | null;
	room_ids: FormControl<number[] | null> | number[] | null;
	building_uuid: FormControl<string | null> | string | null;
	building_name: FormControl<string | null> | string | null;
	selected_rooms: FormControl<number[] | null> | number[] | null;
	surgeon_organization_id: FormControl<string | null> | string | null;
	consent_form: FormControl<string | null> | string | null;
	patient_type: FormControl<string | null> | string | null;
	appointment_type: FormControl<number | null> | number | null;
	appointment_department_name: FormControl<string | null> | string | null;
	appointment_hospital_name: FormControl<string | null> | string | null;
	appointment_hospital_uuid: FormControl<string | null> | string | null;
	appointment_department_uuid: FormControl<string | null> | string | null;
	appointment_nurse_station: FormControl<string | null> | string | null;
	appointment_doctor_name: FormControl<string | null> | string | null;
	appointment_doctor_organization_id: FormControl<string | null> | string | null;
	appointment_doctor_uuid: FormControl<string | null> | string | null;
	speciality: FormControl<string | null> | string | null;
	appointment_date: FormControl<string | null> | string | null;
	appointment_time: FormControl<string | null> | string | null;
	station_contact_number: FormControl<string | null> | string | null;
	appointment_source: FormControl<string | null> | string | null;
	lead_source: FormControl<number | null> | number | null;
	appointment_note: FormControl<string | null> | string | null;
	visit_id: FormControl<string | null> | string | null;
	visit_uuid: FormControl<string | null> | string | null;
	visit_no: FormControl<string | null> | string | null;

	department_uuid: FormControl<string | null> | string | null;
	department_name: FormControl<string | null> | string | null;
	nurse_station_id: FormControl<string | null> | string | null;
	nurse_station_name: FormControl<string | null> | string | null;
	surgeon_uuid: FormControl<string | null> | string | null;
	surgeon_name: FormControl<string | null> | string | null;
	co_surgeons: FormControl<Array<ORCoSurgeon> | null> | Array<ORCoSurgeon> | null;
	anes_type: FormControl<Array<number> | null> | Array<number> | null;
	anesthetists: FormControl<Array<ORAnesthetist> | null> | Array<ORAnesthetist> | null;
	principal_diagnosis: FormGroup<PrincipalDiagnosisForm> | PrincipalDiagnosisForm | null;
	pre_admission_diagnosis: FormGroup<preAdmissionDiagnosisForm> | preAdmissionDiagnosisForm | null;
	other_diagnosis: FormGroup<otherDiagnosisForm> | otherDiagnosisForm | null;
	pre_op_problem: FormControl<string | null> | string | null;
	pre_op_care_note: FormControl<string | null> | string | null;
	co_surgeon_list: FormControl<Array<ORCoSurgeon> | null> | Array<ORCoSurgeon> | null;
	anes_type_list: FormControl<Array<number> | null> | Array<number> | null;
	anesthetist_list: FormControl<Array<ORAnesthetist> | null> | Array<ORAnesthetist> | null;

	principal_diagnosis_list: FormControl<any> | null;
	pre_admission_diagnosis_list: FormControl<any> | null;
	other_diagnosis_list: FormControl<any> | null;

	admission_number: FormControl<string | null> | string | null;
	admission_id: FormControl<number | null> | number | null;
	payment_type: FormControl<string | null> | string | null;
	updated_at: FormControl<string | null> | string | null;
	updated_by: FormControl<string | null> | string | null;

  is_disabled?:FormControl <boolean |null>
}

interface IPrincipalDiagnosis {
	id: FormControl<number | null> | number | null;
	medical_code_parent: FormControl<number | null> | number | null;
	medical_code_child: FormControl<number | null> | number | null;
}

export class PrincipalDiagnosisForm {
	id = new FormControl<number | null>(null);
	medical_code_parent = new FormControl<number | null>(null);
	medical_code_child = new FormControl<number | null>(null);
}

export class PrincipalDiagnosisFormModel implements IPrincipalDiagnosis {
	id: number;
	medical_code_parent: number;
	medical_code_child: number;

	static mapFromViewModel(viewData: ORPrincipalDiagnosis): PrincipalDiagnosisFormModel | any {
		const formData = new PrincipalDiagnosisFormModel();
		formData.id = Number(viewData.id);

		if (viewData && viewData?.medical_code_parent) {
			//@ts-ignore
			if (viewData?.medical_code_parent?.id) {
				//@ts-ignore
				formData.medical_code_parent = viewData.medical_code_parent?.id;
			}
			//@ts-ignore
			if (viewData?.medical_code_child?.id) {
				//@ts-ignore
				formData.medical_code_child = viewData.medical_code_child?.id;
			}
		}
		return formData;
	}
}

interface IPreAdmissionDiagnosis {
	id: FormControl<number | null> | number | null;
	medical_code_parent: FormControl<number | null> | number | null;
	medical_code_child: FormControl<number | null> | number | null;
}

export class preAdmissionDiagnosisForm {
	id = new FormControl<number | null>(null);
	medical_code_parent = new FormControl<number | null>(null);
	medical_code_child = new FormControl<number | null>(null);
}

export class PreAdmissionDiagnosisFormModel implements IPreAdmissionDiagnosis {
	id: number;
	medical_code_parent: number;
	medical_code_child: number;

	static mapFromViewModel(viewData: ORPreAdmissionDiagnosis): PreAdmissionDiagnosisFormModel | any {
		const formData = new PreAdmissionDiagnosisFormModel();
		if (viewData?.medical_code_parent) {
			// @ts-ignore
			formData.medical_code_parent = viewData?.medical_code_parent?.id;
		}
		if (viewData?.medical_code_child) {
			// @ts-ignore
			formData.medical_code_child = viewData?.medical_code_child?.map((values: any) => values?.medical_code_child?.id) ?? [];
		}
		// @ts-ignore
		formData.id = viewData?.id;
		return formData as any;
	}
}

interface IOtherDiagnosis {
	id: FormControl<number | null> | number | null;
	medical_code_parent: FormControl<number | null> | number | null;
	medical_code_child: FormControl<number[] | null> | number[] | null;
}

export class otherDiagnosisForm {
	id = new FormControl<number | null>(null);
	medical_code_parent = new FormControl<number | null>(null);
	medical_code_child = new FormControl<number[] | null>(null);
}

export class OtherDiagnosisFormModel implements IOtherDiagnosis {
	id: number;
	medical_code_parent: number;
	medical_code_child: number[];

	static mapFromViewModel(viewData: OROtherDiagnosis): OtherDiagnosisFormModel | any {
		const formData = new OtherDiagnosisFormModel();
		if (viewData.medical_code_parent) {
			formData.medical_code_parent = viewData.medical_code_parent.id;
		}
		if (viewData.medical_code_child) {
			formData.medical_code_child = viewData.medical_code_child?.map((values: any) => values.medical_code_child.id);
		}
		// @ts-ignore
		formData.id = viewData?.id;
		return formData as any;
	}
}

interface IProcedureCode {
	id: FormControl<number | null> | number | null;
	medical_code_parent: FormControl<number | null> | number | null;
	medical_code_child: FormControl<number[] | null> | number[] | null;
}

export class ProcedureCodeForm {
	id = new FormControl<number | null>(null);
	medical_code_parent = new FormControl<number | null>(null);
	medical_code_child = new FormControl<number[] | null>(null);
}

export class ProcedureCodeFormModel implements IProcedureCode {
	id: number;
	medical_code_parent: number;
	medical_code_child: number[];

	static mapFromViewModel(viewData: ORProcedureCode): ProcedureCodeFormModel | any {
		const formData = new ProcedureCodeFormModel();
		if (viewData?.medical_code_parent) {
			formData.medical_code_parent = viewData?.medical_code_parent?.id;
		}
		if (viewData?.medical_code_child) {
			formData.medical_code_child = viewData?.medical_code_child?.map((values: any) => values.medical_code_child.id) ?? [];
		}
		// @ts-ignore
		formData.id = viewData?.id;
		return formData as any;
	}
}

export class ORRequestForm implements IORRequestForm {
	id = new FormControl<number | null>(null);

	or_request_type = new FormControl<number>(0, { validators: [Validators.required], nonNullable: true });
	operation = new FormControl<string | null>(null, { validators: [Validators.required] });
	surgery_category = new FormControl<number | null>(null, { validators: [Validators.required], nonNullable: true });
	surgery_subcategory = new FormControl<number | null>(null, { validators: [Validators.required], nonNullable: true });
	priority_status = new FormControl<number | null>(null, { validators: [Validators.required], nonNullable: true });
	preferred_date = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	preferred_time = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	approx_duration = new FormControl<string | null>(null);

	patient_name = new FormControl<string | null>(null);
	patient_id = new FormControl<string | null>(null);
	patient_uuid = new FormControl<string | null>(null);
	hospital_uuid = new FormControl<string | null>(null);
	hospital_name = new FormControl<string | null>(null);
	room_ids = new FormControl<number[] | null>(null, { validators: [Validators.required], nonNullable: true });
	building_uuid = new FormControl<string | null>(null);
	building_name = new FormControl<string | null>(null);
	selected_rooms = new FormControl<number[] | null>(null);
	surgeon_organization_id = new FormControl<string | null>(null);
	consent_form = new FormControl<string | null>(null);
	patient_type = new FormControl<string | null>(null);
	appointment_type = new FormControl<number | null>(null);
	appointment_department_name = new FormControl<string | null>(null);
	appointment_hospital_name = new FormControl<string | null>(null);
	appointment_hospital_uuid = new FormControl<string | null>(null);
	appointment_department_uuid = new FormControl<string | null>(null);
	appointment_nurse_station = new FormControl<string | null>(null);
	appointment_doctor_name = new FormControl<string | null>(null);
	appointment_doctor_organization_id = new FormControl<string | null>(null);
	appointment_doctor_uuid = new FormControl<string | null>(null);
	speciality = new FormControl<string | null>(null);
	appointment_date = new FormControl<string | null>(null);
	appointment_time = new FormControl<string | null>(null);
	station_contact_number = new FormControl<string | null>(null);
	appointment_source = new FormControl<string | null>(null);
	lead_source = new FormControl<number | null>(null);
	appointment_note = new FormControl<string | null>(null);
	visit_id = new FormControl<string | null>(null);
	visit_uuid = new FormControl<string | null>(null);
	visit_no = new FormControl<string | null>(null);

	department_name = new FormControl<string | null>(null);
	department_uuid = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	nurse_station_id = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	nurse_station_name = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	surgeon_uuid = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	surgeon_name = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	co_surgeons = new FormControl<ORCoSurgeon[] | null>([]);
	anes_type = new FormControl<number[] | null>([]);
	anesthetists = new FormControl<ORAnesthetist[] | null>([]);
	principal_diagnosis = new FormGroup<PrincipalDiagnosisForm>(new PrincipalDiagnosisForm());
	pre_admission_diagnosis = new FormGroup<preAdmissionDiagnosisForm>(new preAdmissionDiagnosisForm());
	other_diagnosis = new FormGroup<otherDiagnosisForm>(new otherDiagnosisForm());
	pre_op_problem = new FormControl<string | null>(null);
	pre_op_care_note = new FormControl<string | null>(null);
	co_surgeon_list = new FormControl<ORCoSurgeon[] | null>([]);
	anes_type_list = new FormControl<number[] | null>([]);
	anesthetist_list = new FormControl<ORAnesthetist[] | null>([]);

	surgery_category_obj = new FormControl<any>(null);
	surgery_subCategory_obj = new FormControl<any>(null);
	durationHour = new FormControl<string | null>(null);
	durationMin = new FormControl<string | null>(null);
	room_id_list = new FormControl<IOrRoom[] | Array<any> | null>(null);

	principal_diagnosis_list = new FormControl<any | null>(null);
	pre_admission_diagnosis_list = new FormControl<any | null>(null);
	other_diagnosis_list = new FormControl<any | null>(null);
	request_status = new FormControl<string | null>(null);

	admission_number = new FormControl<string | null>(null);
	admission_id = new FormControl<number | null>(null);
	payment_type = new FormControl<string | null>(null);
	created_at = new FormControl<string | null>(null);
	updated_at = new FormControl<string | null>(null);
	updated_by = new FormControl<string | null>(null);
  is_disabled=new FormControl <boolean | null>(true)
  procedure_code = new FormGroup<ProcedureCodeForm>(new ProcedureCodeForm());
}

export class ORRequestFormModel {
	id: number | null;
	or_request_type: number;
	operation: string;
	surgery_category: number;
	surgery_subcategory: number;
	priority_status: number;
	preferred_date: string;
	preferred_time: string;
	approx_duration: string;
	patient_name: string;
	patient_id: string;
	patient_uuid: string;
	hospital_uuid: string;
	hospital_name: string;
	room_ids: number[];
	building_uuid: string;
	building_name: string;
	selected_rooms: number[];
	department_name: string;
	department_uuid: string;
	nurse_station_name: string;
	nurse_station_id: string;
	surgeon_name: string;
	surgeon_uuid: string;
	surgeon_organization_id: string;
	consent_form: string;
	patient_type: string;
	appointment_type: number;
	appointment_department_name: string;
	appointment_hospital_name: string;
	appointment_hospital_uuid: string;
	appointment_department_uuid: string;
	appointment_nurse_station: string;
	appointment_doctor_name: string;
	appointment_doctor_organization_id: string;
	appointment_doctor_uuid: string;
	speciality: string;
	appointment_date: string;
	appointment_time: string;
	station_contact_number: string;
	appointment_source: string;
	lead_source: number;
	appointment_note: string;
	visit_id: string;
	visit_uuid: string;
	visit_no: string;

	co_surgeons: ORCoSurgeon[] | null;
	anes_type: number[];
	anesthetists: ORAnesthetist[] | null;
	principal_diagnosis: ORPrincipalDiagnosis;
	pre_admission_diagnosis: ORPreAdmissionDiagnosis;
	other_diagnosis: OROtherDiagnosis | null;
	pre_op_problem: string;
	pre_op_care_note: string;
	co_surgeon_list: ORCoSurgeon[] | null;
	anes_type_list: ORAnesType[] | number[];
	anesthetist_list: ORAnesthetist[] | null;
	surgery_category_obj: any;
	surgery_subCategory_obj: any;
	durationHour: string | null;
	durationMin: string | null;
	room_id_list: IOrRoom[] | any[] | null;

	principal_diagnosis_list: any | null;
	pre_admission_diagnosis_list: any | null;
	other_diagnosis_list: any | null;
	request_status: string | null;

	admission_number: string | null;
	admission_id: number | null;
	payment_type: string | null;
	created_at: string | null;
	updated_at: string | null;
	updated_by: string | null;
  procedure_code: ORProcedureCode | null;

	static mapFromViewModel(viewData: ORRequestViewModel): ORRequestFormModel {
		const formData = new ORRequestFormModel();

		formData.id = viewData.id;
		formData.or_request_type = viewData.or_request_type;
		formData.operation = viewData.operation;
		formData.surgery_category = viewData.surgery_category.id ?? 0;
		formData.surgery_subcategory = viewData.surgery_subcategory.id ?? 0;
		formData.surgery_category_obj = viewData.surgery_category ?? {};
		formData.surgery_subCategory_obj = viewData.surgery_subcategory ?? {};
		formData.priority_status = viewData.priority_status.id;
		formData.preferred_date = parseDate(viewData.preferred_date, "DD-MM-YYYY", "YYYY-MM-DD");
		formData.preferred_time = viewData.preferred_time;
		formData.approx_duration = viewData.approx_duration;
		formData.durationHour = viewData.approx_duration ? viewData.approx_duration.split(":")[0] : null;
		formData.durationMin = viewData.approx_duration ? viewData.approx_duration.split(":")[1] : null;

		formData.patient_name = viewData.patient_name;
		formData.patient_id = viewData.patient_id;
		formData.patient_uuid = viewData.patient_uuid;
		formData.hospital_uuid = viewData.hospital_uuid;
		formData.hospital_name = viewData.hospital_name;
		formData.room_ids = viewData.room_ids.map(row => row.room_info.id);
		formData.room_id_list = viewData.room_ids ?? [];
		formData.building_uuid = viewData.building_uuid;
		formData.building_name = viewData.building_name;
		formData.selected_rooms = viewData.room_ids.map(row => row.room_info?.id);
		formData.patient_type = viewData.patient_type;
		formData.appointment_type = viewData.appointment_type;
		formData.appointment_department_name = viewData.appointment_department_name;
		formData.appointment_hospital_name = viewData.appointment_hospital_name;
		formData.appointment_hospital_uuid = viewData.appointment_hospital_uuid;
		formData.appointment_department_uuid = viewData.appointment_department_uuid;
		formData.appointment_nurse_station = viewData.appointment_nurse_station;
		formData.appointment_doctor_name = viewData.appointment_doctor_name;
		formData.appointment_doctor_organization_id = viewData.appointment_doctor_organization_id;
		formData.appointment_doctor_uuid = viewData.appointment_doctor_uuid;
		formData.speciality = viewData.speciality;
		formData.appointment_date = viewData.appointment_date;
		formData.appointment_time = viewData.appointment_time;
		formData.station_contact_number = viewData.station_contact_number;
		formData.appointment_source = viewData.appointment_source;
		formData.lead_source = viewData.lead_source;
		formData.appointment_note = viewData.appointment_note;
		formData.visit_id = viewData.visit_id;
		formData.visit_uuid = viewData.visit_uuid;
		formData.visit_no = viewData.visit_no;
		formData.consent_form = viewData.consent_form;

		formData.department_uuid = viewData.department_uuid;
		formData.department_name = viewData.department_name;
		formData.nurse_station_id = viewData.nurse_station_id;
		formData.nurse_station_name = viewData.nurse_station_name;
		formData.surgeon_uuid = viewData.surgeon_uuid;
		formData.surgeon_organization_id = viewData.surgeon_organization_id;
		formData.surgeon_name = viewData.surgeon_name;
		// formData.co_surgeons = viewData.co_surgeons.map(row => row.co_surgeon_uuid) ?? [];
		formData.co_surgeons = viewData.co_surgeons;
		formData.anes_type = viewData.anes_type.map((item:any)=> item.anes_type?.id) ?? []
		// formData.anesthetists = viewData.anesthetists.map(row => row.anesthetist_uuid) ?? [];;
		formData.anesthetists = viewData.anesthetists;
		// formData.other_diagnosis = viewData.other_diagnosis;
		formData.pre_op_problem = viewData.pre_op_problem;
		formData.pre_op_care_note = viewData.pre_op_care_note;

		formData.co_surgeon_list = viewData.co_surgeon_list;
		formData.anes_type_list = viewData.anes_type_list;
		formData.anesthetist_list = viewData.anesthetist_list;
		formData.pre_admission_diagnosis = PreAdmissionDiagnosisFormModel.mapFromViewModel(
			viewData.pre_admission_diagnosis
		);
		formData.principal_diagnosis = Object.keys(viewData?.principal_diagnosis).length ? PrincipalDiagnosisFormModel.mapFromViewModel(viewData.principal_diagnosis) : null;
		formData.other_diagnosis = OtherDiagnosisFormModel.mapFromViewModel(viewData.other_diagnosis);
		formData.principal_diagnosis_list = viewData.principal_diagnosis ?? {};
		formData.pre_admission_diagnosis_list = viewData.pre_admission_diagnosis ?? [];
		formData.other_diagnosis_list = viewData.other_diagnosis ?? [];
		formData.request_status = viewData.or_request_status ?? [];

		formData.admission_number = viewData.admission_number;
		formData.admission_id = viewData.admission_id;
		formData.payment_type = viewData.payment_type;
		formData.created_at = viewData.created_at ?? null;
		formData.updated_at = null;
		formData.updated_by = null;
    formData.procedure_code = ProcedureCodeFormModel.mapFromViewModel(viewData.procedure_code);
		return formData;
	}
}

interface IORRequestFrom {
	or_requests: FormArray<FormGroup<ORRequestForm | null>> | ORRequestFormModel[] | null;
}

export class ORRequestFrom implements IORRequestFrom {
	or_requests = new FormArray<FormGroup<ORRequestForm | null>>([]);
}

export class ORRequestArrayFormModel implements IORRequestFrom {
	or_requests: ORRequestFormModel[];

	static mapFromViewModel(viewData: { or_requests: ORRequestViewModel[] }): ORRequestArrayFormModel {
		const formData = new ORRequestArrayFormModel();

		formData.or_requests = viewData.or_requests.map(row => ORRequestFormModel.mapFromViewModel(row));

		return formData;
	}
}
