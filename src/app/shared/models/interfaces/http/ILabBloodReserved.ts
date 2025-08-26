import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { ILabBloodStock } from "./ILabBloodStock";

export interface ILabBloodReserved extends IConcurrencyRequestV2 {
	patient_uuid: string;
	patient_id: string;
	patient_first_name: string;
	patient_last_name: string;
	patient_middle_name: string;
	visit_uuid: string;
	department_id: string;
	reserved_status: string;
	reserved_note: string;
	reserved_date: string;
	transfusion_date: string;
	blood_stock: ILabBloodStock;
}
