import { PatientLoginViewModel } from "./../../../models/view/patient-login.view";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { Injectable } from "@angular/core";
import { PatientLoginHttpService } from "../http/patient-login-http.service";
import { PatientLoginPayload } from "@shared/models/payload/patient-login.payload";

@Injectable()
export class PatientLoginWrapperService {
	constructor(private patientLoginHttpService: PatientLoginHttpService) {}

	patientLogin(payload: PatientLoginPayload): Observable<PatientLoginViewModel> {
		return this.patientLoginHttpService
			.patientLogin(payload)
			.pipe(map(response => PatientLoginViewModel.mapFromHttpModel(response)));
	}

	consentSubmit(payload: { id: number; telemedFormStatus: boolean }): Observable<any> {
		return this.patientLoginHttpService.consentSubmit(payload);
	}
}
