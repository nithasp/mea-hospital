import { IDropdownItem } from "./IDropdownItem";

export interface IHospital {
	enabled: number;
	id: number;
	hospital_type: IDropdownItem;
	hospital_code: string;
	hospital_name: string;
	enable: boolean;
	address: string;
	bedCount: number;
}
