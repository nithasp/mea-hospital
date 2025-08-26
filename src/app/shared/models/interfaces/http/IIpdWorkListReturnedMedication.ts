import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IIpdWorkListReturnedMedication extends IConcurrencyRequestV2 {
	returned_medicines_id: number;
	order_item_id: number;
	order_date: string;
	drug_item_id: string;
	item_name: string;
	current_dispensed: number;
	returned: number;
	batch_no: any;
	outlet: any;
	unit: string;
	order_type: string;
	return_notes: string;
	returned_by: string;
	returned_status: string;
	returned_date: string;
}
