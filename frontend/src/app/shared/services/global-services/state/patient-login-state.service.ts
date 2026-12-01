import { BehaviorSubject, Observable } from "rxjs";
import { Injectable } from "@angular/core";
import { PatientLoginViewModel } from "@shared/models/view/patient-login.view";

@Injectable({
	providedIn: "root"
})
export class PatientLoginStateService {
	private _patientVisitDetails$ = new BehaviorSubject<PatientLoginViewModel | null>(null);

	get patientVisitDetails(): PatientLoginViewModel | null {
		return this._patientVisitDetails$.value;
	}

	get patientVisitDetails$(): Observable<PatientLoginViewModel | null> {
		return this._patientVisitDetails$;
	}

	setPatientVisitDetails(visitDetails: PatientLoginViewModel) {
		this._patientVisitDetails$.next(visitDetails);
	}
}
