import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IPatientManagementConsultsRecord extends IConcurrencyRequestV2 {
	id: number;
	department_uuid: string;
	department_name: string;
	station_uuid: string;
	station_name: string;
	doctor_uuid: string;
	doctor_name: string;
	start_date: string | null;
	start_time: string | null;
	consultation_to: ConsultationDetails;
	consultation_type: ConsultationDetails;
	consultation_status: ConsultationDetails;
	consult_physical_therapist: string | boolean;
	consult_physical_therapist_reason: string | null;
	patient_admission_id: PatientAdmission;
	mas_schedule_id_staff: string | null;
	mas_schedule_id_station: string | null;
	primary_consult_note: NoteDetails;
	other_consult_note: NoteDetails;
	ipd_patient_visit?: any | null;
}

export interface ConsultationDetails {
	id: number;
	name: string;
	sequence: number;
	enum_type: string;
	is_active: number;
}

interface PatientAdmission {
	id: number;
	patient_id: string;
	patient_uuid: string;
	patient_name: string;
	employee_id: string;
	citizen_id: string;
	profile_pic: string | null;
	hospital_uuid: string;
	hospital_name: string;
	department_uuid: string;
	department_name: string;
	doctor_uuid: string;
	doctor_name: string;
	station_uuid: string;
	station_name: string;
	note: string | null;
	cancel_note: string | null;
	is_hold: number;
	admission_no: string;
	admission_ref: string;
	room_types: RoomType[];
	severity_status: ConsultationDetails;
	admit_status: ConsultationDetails;
	admit_type: ConsultationDetails;
	start_date: string;
	start_time: string;
	is_active: number;
	admit_note: string | null;
	visit_uuid: string | null;
	visit_id: number | null;
	ipd_visit_uuid: string | null;
	ipd_visit_id: number | null;
	ward_infos: WardInfo[];
	admit_diagnosis: any[];
	booked_beds: BookedBed[];
	gender: string;
	age: number;
	payer_type: string;
	date_of_birth: string;
	billing_status: string | null;
	is_locked: number | null;
	patient_status: number;
	amount: number;
	is_admitted: number | null;
	is_started_treatment: boolean;
	npo: number;
	patient_visit: string | null;
	consultation_ids: number[];
}

interface NoteDetails {
	id: number;
	doctor_note: string;
}

interface RoomType {
	id: number;
	room: RoomDetails;
}

interface RoomDetails {
	id: number;
	room_type: string;
	hospital_uuid: string | null;
	hospital_name: string | null;
	department_uuid: string | null;
	department_name: string | null;
	is_active: number;
	ward?: any | null;
}

interface WardInfo {
	id: number;
	ward: WardDetails;
}

interface WardDetails {
	id: number;
	ward_name: string;
	hospital_uuid: string;
	hospital_name: string;
	building_uuid: string;
	building_name: string;
	floor_uuid: string;
	floor_name: string;
	department_uuid: string;
	department_name: string;
	station_uuid: string;
	station_name: string;
	note: string;
}

interface BookedBed {
	id: number;
	bed_info: BedInfo;
	old_bed_info: BedInfo | null;
	old_bed_status: string | null;
	new_bed_status: string | null;
	note: string;
	admission_bed_status: string;
	is_ipd_transfer: number;
	is_transfer: number;
	images: string | null;
	start_date_time: string;
	end_date_time: string | null;
}

interface BedInfo {
	id: number;
	bed_no: string;
	bed_status: ConsultationDetails;
	bed_duration: string;
	bed_daily_charge: ChargeDetails | null;
	bed_hospital_charge: ChargeDetails | null;
	bed_nursing_charge: ChargeDetails | null;
	bed_other_charge: ChargeDetails | null;
	room_info: RoomDetails;
	is_active: number;
}

interface ChargeDetails {
	id: number;
	item_id: string;
	item_name_english: string;
	item_name_local: string | null;
	search_keyword: string[];
	unit_english: number;
	unit_local: number;
	is_active: number;
	order_confirm_text: string | null;
	order_confirm_text_status: string;
	instruction_english: string | null;
	instruction_local: string | null;
	description_english: string | null;
	description_local: string | null;
	account_code: string | null;
	start_date: string;
	check_history: string;
	check_history_time_unit: string | null;
	check_history_day: string | null;
	doctor_fee: string;
	commission: string;
	reference_code: string | null;
	govt_name: string | null;
	tmt: string[];
	ahfs: string | null;
	ucef_code: string | null;
	required_form: string[];
	permission_control: string;
	required_form_status: string;
	procedure_category: string | null;
	sub_category: string | null;
	duration: number | null;
	duration_unit: number;
	check_history_alert: number;
	is_procedure: number;
	is_dental: number;
	pricing: PricingDetails | null;
}

interface PricingDetails {
	id: number;
	cost_price: number | null;
	base_price: number | null;
	opd_price: number;
	ipd_price: number | null;
	income_type: number;
	bill_number: string | null;
	bill_code: string | null;
	no_discount: string | null;
	vat_applicable: string | null;
	adp_type: string | null;
	adp_code: string | null;
	product_category_max: string | null;
	fwf_item_code: string | null;
	medical_expenses_sub_category: string | null;
	treatment_cost_group: string | null;
	ucef_code: string | null;
	ucef_name: string | null;
	state_item_code: string | null;
	simb_category: string | null;
}
