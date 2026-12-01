import { IDropdownItem } from "src/app/features/restricted-features/setting/core/interfaces/http/IDropdownItem";

export interface IHospital {
	code: number;
	id: number;
	hospital_type: IDropdownItem;
	name: string;
}
