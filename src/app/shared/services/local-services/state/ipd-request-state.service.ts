import { BehaviorSubject, Subject } from "rxjs";

import { Injectable } from "@angular/core";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { Router } from "@angular/router";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";
import { isEqual } from "lodash";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { IVisit } from "@shared/models/interfaces/http/IVisit";

@Injectable({ providedIn: "root" })
export class IPDRequestStateService {
	public _currentIPDVisit$ = new BehaviorSubject<VisitViewModel | null>(null);
	public _ipdConfig$ = new BehaviorSubject<ComponentConfig>(defaultComponentConfig);
	private _patientDetail$ = new BehaviorSubject<PatientViewModel | null>(null);
  public _currentOpdConsultVisit$ = new BehaviorSubject<VisitViewModel | null>(null);


	constructor(private router: Router) {}

	public _currentIPDAdmission$ = new BehaviorSubject<IPDDoctorPatientListViewModel | null>(null);

	get currentIPDVisit(): VisitViewModel | null {
		return this._currentIPDVisit$.value;
	}

	get currentIPDAdmission(): IPDDoctorPatientListViewModel | null {
		return this._currentIPDAdmission$.value;
	}

	get ipdConfig(): ComponentConfig | null {
		return this._ipdConfig$.value;
	}

	get patientDetail(): PatientViewModel | null {
		return this._patientDetail$.value;
	}

	get patientDetail$() {
		return this._patientDetail$.asObservable();
	}

	setCurrentIPDVisit(currentIPDVisit: VisitViewModel | null) {
		if (!isEqual(currentIPDVisit, this.currentIPDVisit)) {
			this._currentIPDVisit$.next(currentIPDVisit);
		}
	}

	setComponentConfig(ipdConfig: ComponentConfig) {
		this._ipdConfig$.next(ipdConfig);
	}

	setCurrentIPDAdmission(currentIPDAdmission: IPDDoctorPatientListViewModel | null) {
		if (!isEqual(currentIPDAdmission, this.currentIPDAdmission)) {
			this._currentIPDAdmission$.next(currentIPDAdmission);
		}
	}

	setPatienDetail(data: PatientViewModel): void {
		this._patientDetail$.next(data);
	}

	resetState() {
		this.setCurrentIPDAdmission(null);
		this.setCurrentIPDVisit(null);
		this.setComponentConfig(defaultComponentConfig);
	}
	setCurrentOpdConsultVisit(data: VisitViewModel) {
		this._currentOpdConsultVisit$.next(data);
	}
	get currentOpdConsultVisit$() {
		return this._currentOpdConsultVisit$.asObservable();
	}
		

}

export interface ComponentConfig {
	showSaveAll: boolean;
	isSaveAllTriggered: boolean;
	isSaveAllLoading: boolean;
	showMedProfile: boolean;
	showMedicalRecord: boolean;
	isRouteChangeable: boolean;
}

const defaultComponentConfig: ComponentConfig = {
	showSaveAll: true,
	isSaveAllTriggered: false,
	isSaveAllLoading: false,
	showMedProfile: false,
	showMedicalRecord: true,
	isRouteChangeable: false
};
