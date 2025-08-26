import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IMasterData } from "../base/IMasterData";

import { AdmitRequestEnumResponse, AdmitRequestWardInfo } from "./IAdmitRequest";
import { IDiagnosis } from "./IExaminationNote";
import { IJavaVisit, TblPatientpaymentmethod } from "./IJavaVisit";
import { IPreOrder } from "./IPreOrder";
import { IRoomType } from "./IRoomType";
import { IWardSetupBed } from "./IWardSetupBed";

export interface IIPDDoctorPatientList extends IConcurrencyRequestV2 {
	ward_infos: { id: number; ward: AdmitRequestWardInfo }[];
	room_types: { id: number; room: IRoomType }[];
	booked_beds: {
		note: string;
		admission_bed_status: string;
		bed_info: IWardSetupBed;
	}[];
	patient_id: string;
	patient_uuid: string;
	admission_ref: string | null;
	patient_name: string;
	patient_status: number;
	age: number;
	date_of_birth: string;
	sex: string;
	gender?: string | null;
	doctor_uuid: string;
	doctor_name: string;
	station_uuid: string;
	station_name: string;
	start_date?: string;
	start_time?: string;
	patient_payment_methods: TblPatientpaymentmethod[];
	amount: number;
	admit_status: AdmitRequestEnumResponse;
	admit_type: AdmitRequestEnumResponse;
	admission_no: number;
	npo: number;
	visit_id: number;
	visit_uuid: string;
	hospital_uuid: string;
	hospital_name: string;
	department_uuid: string;
	department_name: string;
	ipd_visit_id: number;
	ipd_visit_uuid: string;
	note: string;
	severity_status: AdmitRequestEnumResponse;
	is_started_treatment: boolean;
	is_admitted: boolean;
	current_visit_status: IMasterData | null;
	nurse_visit_status: IMasterData | null;
	doctor_visit_status: IMasterData | null;
	is_case_transferred: boolean;
	pre_order?: IPreOrder;
	payer_type: string | null;
	transient_patient_consultations?: any[] | null;
	admit_diagnosis: Array<IDiagnosis> | null;
	consulted_doctor?: any[] | null;
	patient_consultations_list?: any[] | null;
	ipd_patient_visit: IJavaVisit | null;
}

export interface PaymentMethod {
	id_int: number;
	med_type: string;
	med_label: string;
	med_thai_label: string;
	person_title_sex_id: any;
}
