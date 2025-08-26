import { Component, OnInit } from "@angular/core";
import { FormControl } from "@angular/forms";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { STORAGE_KEY_PATIENT_ID } from "@shared/constants/storage-keys";
import { getLocalStorageItem, removeLocalStorageItem } from "@shared/functions";
import { PatientLoginPayload } from "@shared/models/payload/patient-login.payload";
import { PatientLoginViewModel } from "@shared/models/view/patient-login.view";
import { PatientLoginStateService } from "@shared/services/global-services/state/patient-login-state.service";
import { PatientLoginWrapperService } from "@shared/services/local-services/wrapper/patient-login-wrapper.service";
import { finalize } from "rxjs";

@Component({
	selector: "app-consent-view",
	templateUrl: "./consent-view.component.html",
	styleUrl: "./consent-view.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "patientLogin" }]
})
export class ConsentViewComponent extends BaseComponent implements OnInit {
	public isLoading: boolean = false;
	public isConsentAgreed: FormControl<boolean | null> = new FormControl(false);
	public isMeetStarted: boolean = false;

	constructor(
		private router: Router,
		private translocoService: TranslocoService,
		private patientLoginStateService: PatientLoginStateService,
		private patientLoginWrapperService: PatientLoginWrapperService
	) {
		super();
	}

	get patientVisitDetails(): PatientLoginViewModel | null {
		return this.patientLoginStateService.patientVisitDetails;
	}

	get consentInformationArray(): string[] | undefined {
		if (this.translocoService.getActiveLang() === "th") {
			return this.patientVisitDetails?.telemedicineConsentInformationThai.split("\n");
		}

		return this.patientVisitDetails?.telemedicineConsentInformationEng.split("\n");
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

	public handleContinue() {
		if (this.isConsentAgreed.invalid) return;

		const payload = { id: Number(this.patientVisitDetails?.patientId), telemedFormStatus: this.isConsentAgreed.value! };

		this.patientLoginWrapperService
			.consentSubmit(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: _response => {
					const telemedUrl = this.patientVisitDetails?.telemedMeetingUrl;

					if (!telemedUrl) return;

					this.isMeetStarted = true;

					window.open(telemedUrl, "_blank");
				}
			});
	}

	public handleLogout() {
		removeLocalStorageItem(STORAGE_KEY_PATIENT_ID);
		this.router.navigate(["/patient-login"]);
	}
}
