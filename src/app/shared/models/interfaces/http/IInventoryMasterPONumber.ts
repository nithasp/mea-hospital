import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IInventoryMasterPONumber extends IConcurrencyRequestV2 {
	prefix: string;
	description: string;
}
