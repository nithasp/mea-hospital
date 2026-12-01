import { ICommonFiltersV2 } from "../base/IFiltersV2";

export interface IPatientMangementConsultsFilters extends ICommonFiltersV2 {
	// admission_id: number;
	patient_admission_id?: number;
	patient_uuid?: string;
}
