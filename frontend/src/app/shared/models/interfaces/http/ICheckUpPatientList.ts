import { IMedicalPackage } from "./IPatientMedicalPackage";
import { ISapEmployee } from "./ISapEmployees";

export interface IPreparedCheckList {
	id: number;
	medical_package: IMedicalPackage;
	project_setup: IProjectSetup;
	national_id: string;
	examination_date: string;
	pre_visit_no: string;
	is_medical_package_utilized: boolean;
	is_medical_package_completed: boolean;
	employee_detail: ISapEmployee;
	check_in_status: boolean;
	plan_names: IPlanNames;
	payment_methods: IMedEnum[];
	latest_visit_uuid: string;
}

export interface IPendingList {
	id: string;
	id_ulid: string;
	lab_processed_order_count: number;
	lab_total_order_count: number;
	radio_processed_order_count: number;
	radio_total_order_count: number;
	medical_package_employees: IPreparedCheckList;
	plan_names: IPlanNames;
	payment_methods: IMedEnum[];
	patient_details: IPatientDetails;
}

export interface IPatientDetails {
	id: string;
	id_ulid: string;
	employee_id: string;
	person_detail: IPersonDetail;
}

export interface IPersonDetail {
	dob: string;
	age: number;
	gender: IMedEnum;
	person_full_name: string;
	person_full_name_th: string;
}

export interface IProjectSetup {
	id: number;
	project_id: string;
	project_name: string;
	project_start_date: string;
	project_end_date: string;
}

export interface IPlanNames {
	plan_name_th: string;
	plan_name: string;
}

export interface IMedEnum {
	id_int: number;
	med_type: string;
	med_label: string;
	med_thai_label: string;
	created_at: string;
	updated_at: string;
	deleted_at: string;
}
