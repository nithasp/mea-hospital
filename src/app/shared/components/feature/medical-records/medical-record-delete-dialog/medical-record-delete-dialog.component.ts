import { finalize } from "rxjs";

import { Component, Inject } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	standalone: true,
	selector: "app-medical-record-delete-dialog",
	templateUrl: "./medical-record-delete-dialog.component.html",
	styleUrls: ["./medical-record-delete-dialog.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }],
	imports: [DialogComponent, ButtonComponent, IconComponent, TranslocoModule]
})
export class MedicalRecordDeleteDialogComponent extends BaseComponent {
	isLoading: boolean = false;

	constructor(
		private opdWrapperService: OpdWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<MedicalRecordDeleteDialogComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			recordId: number;
		}
	) {
		super();
	}

	onDeleteMedicalRecord() {
		this.isLoading = true;

		this.opdWrapperService
			.deleteMedicalRecord(this.data?.recordId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: () => {
					const message = this.translocoService.translate("Medical record removed successfully", {}, "opd");
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(true);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	onClose() {
		this.matDialogRef.close();
	}
}
