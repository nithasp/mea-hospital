import { finalize } from "rxjs/operators";

import { Component, Inject } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PatientSyncPayload } from "@shared/models/payload/patient-sync.payload";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";

@Component({
	selector: "app-patient-profile-sync-dialog",
	templateUrl: "./patient-profile-sync-dialog.component.html",
	styleUrls: ["./patient-profile-sync-dialog.component.scss"]
})
export class PatientProfileSyncDialogComponent extends BaseComponent {
	profileIdControl = new FormControl<string | null>(null);
	profileControlError = "";
	stopCameraScanning = false;
	isCameraLoaded = false;

	isSyncing = false;

	isSuccess = false;

	constructor(
		private marDialogRef: MatDialogRef<PatientProfileSyncDialogComponent>,
		private patientWrapperService: PatientWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			patientDetails: PatientViewModel;
		}
	) {
		super();
	}

	onDialogWrapperClose(data: boolean) {
		if (!this.isCameraLoaded) {
			this.stopCameraScanning = true;
			return;
		}
		this.stopCameraScanning = data;
	}

	scannedData(data: string | null) {
		this.onSearchClick(data);
	}

	cameraStatus(data: boolean) {
		this.isCameraLoaded = data;
	}

	onSearchClick(scannedData?: string | null) {
		this.stopCameraScanning = true;
		this.isSyncing = true;
		const scannedArr = scannedData?.split("_");
		const payload = PatientSyncPayload.mapFromViewModel(this.data.patientDetails);
		if (scannedArr) {
			payload.user_id = scannedArr[0];
			payload.profile_id = +scannedArr[1];
			this.profileIdControl.setValue(scannedArr[1]);
		}
		this.patientWrapperService
			.syncPatientData(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isSyncing = false;
				})
			)
			.subscribe({
				next: response => {
					if (response.status) {
						if (response.status.code === 1000) {
							this.isSuccess = true;
						} else if (
							response.status.code === 1799 ||
							response.status.code === 1899 ||
							response.status.code === 1999
						) {
							this.stopCameraScanning = false;
							this.profileControlError = this.translocoService.translate(
								response.status.description,
								{},
								"registration"
							);
							this.profileIdControl.setErrors({ syncValidationError: true });
							this.profileIdControl.markAllAsTouched();
						}
					}
				}
			});
	}
}
