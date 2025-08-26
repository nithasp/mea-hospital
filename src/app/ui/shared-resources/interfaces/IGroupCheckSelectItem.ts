import { Observable } from "rxjs";

import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

export interface IGroupCheckSelectItem {
	placeholder: Observable<string>;
	obs$: (pageConfig: ICommonFilters, search: string) => Observable<Array<AutoCompleteOption<any>>>;
	name: string;
	checkboxItem?: string;
	isPaginatedData: boolean;
}
