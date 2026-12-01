export interface IDropdownItem {
	id: number;
	name: string;
}

export interface IHospitalDropdownItem extends IDropdownItem {
	code: string;
}
