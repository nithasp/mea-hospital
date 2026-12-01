import { IDropdownItem } from "../interfaces/http/IDropdownItem";

export class DropdownItemViewModel {
	id: string;
	name: string;

	static mapFromHttpModel(httpData: IDropdownItem): DropdownItemViewModel {
		const viewData = new DropdownItemViewModel();
		viewData.id = httpData.id;
		viewData.name = httpData.name;
		return viewData;
	}
}
