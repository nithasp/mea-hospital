import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { STORAGE_KEY_PATIENT_ID } from "@shared/constants/storage-keys";
import { getLocalStorageItem } from "@shared/functions";
import { PatientLoginPayload } from "@shared/models/payload/patient-login.payload";
import { PatientLoginViewModel } from "@shared/models/view/patient-login.view";
import { PatientLoginStateService } from "@shared/services/global-services/state/patient-login-state.service";
import { PatientLoginWrapperService } from "@shared/services/local-services/wrapper/patient-login-wrapper.service";
import { finalize } from "rxjs";

@Component({
	selector: "app-login-view",
	templateUrl: "./login-view.component.html",
	styleUrl: "./login-view.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "patientLogin" }]
})
export class LoginViewComponent extends BaseComponent implements OnInit {
	public isLoading: boolean = false;

	constructor(
		private router: Router,
		private patientLoginStateService: PatientLoginStateService,
		private patientLoginWrapperService: PatientLoginWrapperService
	) {
		super();
	}

	get patientVisitDetails(): PatientLoginViewModel | null {
		return this.patientLoginStateService.patientVisitDetails;
	}

	ngOnInit(): void {
		const patientId = getLocalStorageItem(STORAGE_KEY_PATIENT_ID);
		if (patientId) {
			this.fetchPatientVisitDetails(patientId);
		} else {
			this.router.navigate(["/patient-login"]);
		}
	}

	public fetchPatientVisitDetails(patientId: string) {
		if (!patientId) return;

		this.isLoading = true;

		const payload = PatientLoginPayload.mapFromFormModel({ patient_id: Number(patientId), patient_dob: null });

		this.patientLoginWrapperService
			.patientLogin(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.patientLoginStateService.setPatientVisitDetails(response);
				}
			});
	}
}
