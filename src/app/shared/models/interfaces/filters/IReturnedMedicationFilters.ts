import { ICommonFiltersV2 } from "../base/IFiltersV2";

export interface IReturnMedicationFilters extends ICommonFiltersV2 {
	item_status?: Array<number>;
	order_no?: string;
	admission_id?: number;
	visit_uuid?: string;
}
