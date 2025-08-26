import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface ICorpCatalogPrescriptionRoute extends IConcurrencyRequestV2 {
	action_name: string;
	action_name_local: string;
	route_name: string;
	route_name_local: string;
	action_list: ICorpCatalogPrescriptionRouteAction[];
}

export interface ICorpCatalogPrescriptionRouteAction extends IConcurrencyRequestV2 {
	action_name: string;
	action_name_local: string;
}

export interface ICorpCatalogPrescriptionFrequency extends IConcurrencyRequestV2 {
	frequency_name: string;
	frequency_name_local: string;
  quantity: number;
  is_prn: number;
	frequency_time_obj: Array<string>;
}

export interface ICorpCatalogPrescriptionIntake extends IConcurrencyRequestV2 {
	intake_name: string;
	intake_name_local: string;
	option_list: ICorpCatalogPrescriptionIntakeOption[];
}

export interface ICorpCatalogPrescriptionIntakeOption extends IConcurrencyRequestV2 {
	option_name: string;
	option_name_local: string;
}

export interface ICorpCatalogPrescriptionIntakeForCode extends IConcurrencyRequestV2 {
	intake_name: string;
	intake_local: string;
	intake_option_value: ICorpCatalogPrescriptionIntakeOptionForCode[];
}

export interface ICorpCatalogPrescriptionIntakeOptionForCode {
	intake_option_id: number;
	intake_option_name: string;
	intake_option_local: string;
	id: number;
}

export interface IPatientOrderMedicationIntakeOptions {
	created_at: string;
	updated_at: string;
	deleted_at: any;
	created_by: string;
	updated_by: string;
	deleted_by: any;
	created_by_name: any;
	updated_by_name: any;
	deleted_by_name: any;
	id: number;
	option_name: string;
	option_name_local: string;
	is_active: number;
}
