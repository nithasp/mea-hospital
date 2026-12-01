import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScanPatientDialogComponent } from 'src/app/features/restricted-features/registration/patient-list/scan-patient-dialog/scan-patient-dialog.component';
import { DIALOG_WIDTH } from '@shared/constants/utility';
import { BaseComponent } from '@shared/components/base/base.component';
import { MatDialog } from '@angular/material/dialog';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { ButtonComponent } from '@ui/button/button.component';
import { IconComponent } from '@ui/icon/icon.component';

@Component({
  selector: 'app-qr-bar-code-scanner',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    ButtonComponent,
    IconComponent
  ],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }],
  templateUrl: './qr-bar-code-scanner.component.html',
  styleUrls: ['./qr-bar-code-scanner.component.scss']
})
export class QrBarCodeScannerComponent extends BaseComponent {
  @Output() onScannerEmit: EventEmitter<any> = new EventEmitter<any>();

  constructor(
    private matDialog: MatDialog,
  ) {
    super();
  }

  openScanPatientDialog() {
		this.matDialog
			.open(ScanPatientDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: qrId => {
					if (!qrId) return;
					this.onScannerEmit.emit(qrId);
				}
			});
	}
}
