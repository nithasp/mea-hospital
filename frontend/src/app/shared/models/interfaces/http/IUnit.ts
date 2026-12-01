import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IUnit extends IConcurrencyRequestV2 {
	unit_english: string;
	unit_local: string;
	type: string;
	module: string;
}
