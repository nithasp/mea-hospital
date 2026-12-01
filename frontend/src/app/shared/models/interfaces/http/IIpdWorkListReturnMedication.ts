import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IIpdWorkListReturnedMedication } from "./IIpdWorkListReturnedMedication";

export interface IIpdWorkListReturnMedication extends IConcurrencyRequestV2 {
	order_date: string;
	item_id: string;
  order_no: string;
  order_item_id: string;
	visit_uuid: string;
	item_name: string;
	dispensed: number;
	returned: number;
	batch_no: string;
	outlet: string;
	unit: string;
	order_type: string;
	returned_list: Array<IIpdWorkListReturnedMedication>;
}
