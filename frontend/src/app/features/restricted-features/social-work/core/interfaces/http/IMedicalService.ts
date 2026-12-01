import { IDropdownItem } from "./IDropdownItem";

export interface IMedicalService {
	admitted_date: string | Date;
	amount: number;
	detail: string;
	discharged_date: string | Date;
	future_amount: number;
	hospital: IDropdownItem;
	id: number;
	status: number;
	total_date: number;
}
