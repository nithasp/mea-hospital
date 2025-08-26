import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IInventoryMasterCompanyType extends IConcurrencyRequestV2 {
	company_type_id: number;
	company_type_name: string;
}
