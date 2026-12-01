import { Component, Inject, OnInit } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";

@Component({
	selector: "app-scan-patient-dialog",
	templateUrl: "./scan-patient-dialog.component.html",
	styleUrls: ["./scan-patient-dialog.component.scss"]
})
export class ScanPatientDialogComponent implements OnInit {
	inputWithRequired = new FormControl("", [Validators.required]);
	stopCameraScanning = false;
	isCameraLoaded = false;
	isHideSearchInput = false;

	constructor(
		private marDialogRef: MatDialogRef<ScanPatientDialogComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isHideSearchInput: boolean;
		}
	) {}

	ngOnInit(): void {
		// 	get data from dialog
		this.isHideSearchInput = this.data?.isHideSearchInput;
	}

	onDialogWrapperClose(data: boolean) {
		if (!this.isCameraLoaded) {
			this.stopCameraScanning = true;
			return;
		}
		this.stopCameraScanning = data;
	}

	scannedData(data: string | null) {
		this.inputWithRequired.setValue(data);
		this.onSearchClick();
	}

	cameraStatus(data: boolean) {
		this.isCameraLoaded = data;
	}

	onSearchClick() {
		this.stopCameraScanning = true;
		this.marDialogRef.close(this.inputWithRequired.value);
	}
}
