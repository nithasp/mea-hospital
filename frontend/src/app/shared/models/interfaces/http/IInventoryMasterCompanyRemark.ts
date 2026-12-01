import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IInventoryMasterCompanyRemark extends IConcurrencyRequestV2 {
	company_remark_id: number;
	company_remark_name: string;
}
