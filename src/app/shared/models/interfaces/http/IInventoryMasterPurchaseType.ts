import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IInventoryMasterPurchaseType extends IConcurrencyRequestV2 {
	purchase_type_id: number;
  purchase_type_name: string;
}
