import { BehaviorSubject, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { CompanyViewModel } from "@shared/models/view/company.view";

@Injectable({
	providedIn: "root"
})
export class CompanyStateService {
	private _company$ = new BehaviorSubject<CompanyViewModel | null>(null);

	get company(): CompanyViewModel | null {
		return this._company$.value;
	}

	get company$(): Observable<CompanyViewModel | null> {
		return this._company$;
	}

	setCompany(company: CompanyViewModel) {
		this._company$.next(company);
	}
}
