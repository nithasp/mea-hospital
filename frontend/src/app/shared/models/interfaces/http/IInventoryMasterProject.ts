import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IInventoryMasterProject extends IConcurrencyRequestV2 {
  project_id: number;
	project_name: string;
}
