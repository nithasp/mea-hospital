import { Injectable } from "@angular/core";
import { Subject } from "rxjs";

@Injectable({ providedIn: "root" })
export class PatientOrderStateService {
	private _fetch$: Subject<void> = new Subject();

	get fetch$() {
		return this._fetch$.asObservable();
	}

	fetch(): void {
		this._fetch$.next();
	}
}
