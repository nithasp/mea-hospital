import { ICommonFiltersV2 } from "../base/IFiltersV2";

export interface IProjectSetupCheckUpListFilter extends ICommonFiltersV2 {
	project?: number;
	departments?: string[];
	medical_packages?: number[];
}
