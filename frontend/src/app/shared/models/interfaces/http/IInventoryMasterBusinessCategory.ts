import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IInventoryMasterBusinessCategory extends IConcurrencyRequestV2 {
	business_category_id: number;
	business_category_name: string;
}
