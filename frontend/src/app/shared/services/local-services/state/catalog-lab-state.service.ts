import { BehaviorSubject } from "rxjs";

import { Injectable } from "@angular/core";
import { FormGroup } from "@angular/forms";

@Injectable({ providedIn: "root" })
export class CatalogLabStateService {
	private _currentLabResultForm$ = new BehaviorSubject<FormGroup<any>[] | null>(null);

	setLabResultData(data: FormGroup<any>[] | null) {
		this._currentLabResultForm$.next(data);
	}

	get currentLabResultForm() {
		return this._currentLabResultForm$.value;
	}
}
