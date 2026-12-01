import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IWorkListPatientOrderFilters extends ICommonFiltersV2 {
	patient_uuid?: string;
	doctor_uuid?: string;
	order_type?: number;
  admission_number?: number;
}
