import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IInventoryMasterSetting extends IConcurrencyRequestV2 {
	value_number: number;
	value_double: number;
	message: string;
  module: string;
	type: string;
}
