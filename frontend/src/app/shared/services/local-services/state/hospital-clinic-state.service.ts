import { BehaviorSubject } from "rxjs";

import { Injectable } from "@angular/core";
import { ClinicViewModel } from "@shared/models/view/clinic.view";
import { HospitalViewModel } from "@shared/models/view/hospital.view";

@Injectable()
export class HospitalClinicStateService {
	private _hospital$ = new BehaviorSubject<HospitalViewModel | null>(null);
	private _clinic$ = new BehaviorSubject<ClinicViewModel | null>(null);

	get hospital(): HospitalViewModel | null {
		return this._hospital$.value;
	}

	get clinic(): ClinicViewModel | null {
		return this._clinic$.value;
	}

	setHospital(hospital: HospitalViewModel) {
		this._hospital$.next(hospital);
	}

	setClinic(clinic: ClinicViewModel) {
		this._clinic$.next(clinic);
	}
}
