import { BehaviorSubject } from "rxjs";

import { Injectable } from "@angular/core";

@Injectable({ providedIn: "root" })
export class FiltersComboStateService {
	public _filterValue$ = new BehaviorSubject<any | null>(null);
	public resetValue$ = new BehaviorSubject<boolean | null>(null);
	public scrollIdentifier = new BehaviorSubject<string | null>(null);

	get filtersValue(): any | null {
		return this._filterValue$.getValue();
	}

	setFiltersValue(filtersData: any) {
		this._filterValue$.next(filtersData);
	}

	setScrollIdentifier(scrollIdentifier: string) {
		this.scrollIdentifier.next(scrollIdentifier);
	}
}
