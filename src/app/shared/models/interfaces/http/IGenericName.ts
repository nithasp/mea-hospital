import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IGenericName extends IConcurrencyRequestV2 {
	generic_name: string;
	generic_name_local: string;
}
