import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IPriceParameter extends IConcurrencyRequestV2 {
	price_parameter: string;
}
