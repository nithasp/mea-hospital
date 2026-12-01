import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface ICorpPharmacyItemAuthorizedPatient extends IConcurrencyRequestV2 {
	id: number;
	permission_control_id: number;
	patient_id: number;
	patient_uuid: number;
	patient_full_name: string;
	start_date: string;
	is_active: number;
}

export interface IPermissionPatient extends IConcurrencyRequestV2 {
	patient_id: number;
	patient_uuid: string;
	patient_full_name: string;
}
