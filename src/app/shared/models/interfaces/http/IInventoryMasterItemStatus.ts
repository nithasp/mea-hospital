import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IInventoryMasterItemStatus extends IConcurrencyRequestV2 {
	item_status_id: string;
	item_status_name: string;
}
