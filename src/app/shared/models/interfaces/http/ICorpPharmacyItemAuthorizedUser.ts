import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface ICorpPharmacyItemAuthorizedUser extends IConcurrencyRequestV2 {
	id: number;
	permission_control_id: number;
	is_active: number;
	staff_uuid: string;
	staff_full_name: string;
	start_date: string;
	staff_type: string;
	department_uuid: string;
	department_name: string;
	medical_licenses: string;
	speciality: string[];
}

export interface IPermissionUser extends IConcurrencyRequestV2 {
	department_uuid: string;
	department_name: string;
	staff_uuid: string;
	staff_type: string;
	medical_licenses: string;
	staff_full_name: string;
	speciality: string[];
}
