import { Component, Inject, OnInit } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { QrScannerComponent } from '@ui/qr-scanner/qr-scanner.component';
import { QrCodeComponent } from '@ui/qr-code/qr-code.component';
import { ButtonComponent } from '@ui/button/button.component';
import { InputTextComponent } from '@ui/controls/input-text/input-text.component';
import { DialogComponent } from '@ui/dialogs/dialog/dialog.component';
import { IconComponent } from '@ui/icon/icon.component';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { TranslocoModule } from '@jsverse/transloco';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-scan-po-item-dialog',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    QrCodeComponent,
		QrScannerComponent,
    ButtonComponent,
    InputTextComponent,
    DialogComponent,
    IconComponent
  ],
  templateUrl: './scan-po-item-dialog.component.html',
  styleUrl: './scan-po-item-dialog.component.scss',
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryPurchaseOrderReceive" }]
})
export class ScanPOItemDialogComponent implements OnInit {
	inputWithRequired = new FormControl("", [Validators.required]);
	stopCameraScanning = false;
	isCameraLoaded = false;
	isHideSearchInput = false;

	constructor(
		private marDialogRef: MatDialogRef<ScanPOItemDialogComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isHideSearchInput: boolean;
		},
    private translocoService: TranslocoService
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