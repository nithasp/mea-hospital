import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { Injectable } from "@angular/core";
import { IBase } from "@shared/models/interfaces/base/IBase";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";
import { IPatientLogin } from "@shared/models/interfaces/http/IPatientLogin";
import { PatientLoginPayload } from "@shared/models/payload/patient-login.payload";

@Injectable()
export class PatientLoginHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	patientLogin(payload: PatientLoginPayload): Observable<IPatientLogin> {
		return this.baseHttpService
			.post<IBase<IPatientLogin>>(`patientLogin`, payload)
			.pipe(map(response => response.data));
	}

	consentSubmit(payload: { id: number; telemedFormStatus: boolean }): Observable<any> {
		return this.baseHttpService.post<IBase<any>>(`patientFormSubmission`, payload).pipe(map(response => response.data));
	}
}
