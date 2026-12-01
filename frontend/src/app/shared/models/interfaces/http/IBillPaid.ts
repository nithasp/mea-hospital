import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IBillPaid extends IConcurrencyRequestV2 {
	cash_payment: number;
	payment_details: any[];
}
