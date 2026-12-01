import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { STORAGE_KEY_PATIENT_ID } from "@shared/constants/storage-keys";
import { TAB_LOAD_DELAY } from "@shared/constants/utility";
import { OpdVisitTypeEnum } from "@shared/enums/opd-visit-type.enum";
import { setLocalStorageItem } from "@shared/functions";
import { PatientLoginForm } from "@shared/models/forms/patient-login.form";
import { PatientLoginPayload } from "@shared/models/payload/patient-login.payload";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PatientLoginStateService } from "@shared/services/global-services/state/patient-login-state.service";
import { PatientLoginWrapperService } from "@shared/services/local-services/wrapper/patient-login-wrapper.service";
import { distinctUntilChanged, finalize, Subject } from "rxjs";

@Component({
	selector: "app-login",
	templateUrl: "./login.component.html",
	styleUrl: "./login.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "patientLogin" }]
})
export class LoginComponent extends BaseComponent implements OnInit {
	public stopCameraScanning = false;
	public resetCameraScanning = false;
	public isCameraLoaded = false;
	public showDob = true;
	public patientLoginForm: FormGroup<PatientLoginForm>;
	public isLoading: boolean = false;
	private _patientIdSubject$: Subject<string> = new Subject();

	constructor(
		private fb: FormBuilder,
		private router: Router,
		private route: ActivatedRoute,
		private patientLoginWrapperService: PatientLoginWrapperService,
		private patientLoginStateService: PatientLoginStateService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();

		this._patientIdSubject$.pipe(distinctUntilChanged(), this.pickUntil()).subscribe(patientId => {
			this.handleLogin(Number(patientId));
		});
	}

	public initializeForm() {
		this.patientLoginForm = this.fb.group<PatientLoginForm>(new PatientLoginForm());
	}

	public cameraStatus(data: boolean) {
		this.isCameraLoaded = data;
	}

	public scannedData(patientId: string | null) {
		if (patientId) this._patientIdSubject$.next(patientId);
	}

	public stopCamera() {
		this.stopCameraScanning = true;
	}

	public handleLogin(scannedPatientId?: number | null) {
		if (!scannedPatientId && this.patientLoginForm.invalid) {
			this.patientLoginForm.markAllAsTouched();
			return;
		}

		this.isLoading = true;

		this.stopCamera();

		const payload = PatientLoginPayload.mapFromFormModel(this.patientLoginForm.getRawValue());
		if (scannedPatientId) {
			payload.patientId = scannedPatientId;
			payload.password = null;
		}

		if (payload.patientId) setLocalStorageItem(STORAGE_KEY_PATIENT_ID, String(payload.patientId));

		this.patientLoginWrapperService
			.patientLogin(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.patientLoginStateService.setPatientVisitDetails(response);

					if (this.patientLoginStateService.patientVisitDetails?.visitTypeValue !== OpdVisitTypeEnum.TELEMED) {
						this.translocoService
							.selectTranslate("invalid_visit_type", {}, "patientLogin")
							.pipe(this.pickFirstOrUntil())
							.subscribe((errMsg: string) => {
								this.utilityService.displayErrorSnackbarWithMessage(errMsg);
							});
						this.resetCameraScanning = true;
						return;
					}

					setTimeout(() => this.router.navigate(["view"], { relativeTo: this.route }), TAB_LOAD_DELAY);
				},
				error: err => {
					this.resetCameraScanning = true;

					const errMsg = err?.error?.error?.errors[0]?.message;
					this.translocoService
						.selectTranslate(errMsg, {}, "patientLogin")
						.pipe(this.pickFirstOrUntil())
						.subscribe((translatedErrMsg: string) => {
							this.utilityService.displayErrorSnackbarWithMessage(translatedErrMsg);
						});
				}
			});
	}

	public redirectToStaffLogin() {
		this.stopCamera();

		setTimeout(() => {
			this.router.navigate(["/login"]);
		}, TAB_LOAD_DELAY);
	}
}
