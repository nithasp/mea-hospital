import { ICommonFiltersV2 } from "../base/IFiltersV2";

export interface IActiveMedicalPackageFilter extends ICommonFiltersV2 {
	patient_id?: string;
}
