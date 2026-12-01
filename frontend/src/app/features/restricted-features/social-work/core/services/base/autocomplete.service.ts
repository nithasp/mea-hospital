import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { IPageableData } from "src/app/features/restricted-features/setting/core/interfaces/base/IBase";

import { Injectable } from "@angular/core";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Injectable({
	providedIn: "root"
})
export class AutocompleteService {
	getAutocompleteOptions<T>(
		obs$: Observable<IPageableData<T>>,
		mapperFn: (item: T) => AutoCompleteOption<T>
	): Observable<Array<AutoCompleteOption<T>>> {
		return obs$.pipe(map(data => data.items.map(item => mapperFn(item))));
	}
}
