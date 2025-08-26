import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IEmergencyAccidentFilter extends ICommonFiltersV2 {
	patient_id?: string;
	visit_id?: string;
}
