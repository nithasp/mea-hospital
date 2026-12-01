import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IItems } from "../../interfaces/IBase";

@Injectable({
	providedIn: "root"
})
export class AutocompleteService {
	getAutocompleteOptions<T>(
		obs$: Observable<IItems<T>>,
		mapperFn: (item: T) => AutoCompleteOption<T>
	): Observable<Array<AutoCompleteOption<T>>> {
		return obs$.pipe(map(data => data.items.map(item => mapperFn(item))));
	}
}
