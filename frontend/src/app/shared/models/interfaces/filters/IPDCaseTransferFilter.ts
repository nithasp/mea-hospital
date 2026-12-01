import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IPDCaseTransferFilter extends ICommonFiltersV2 {
	admission_id?: number;
}
