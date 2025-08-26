import { finalize } from "rxjs";

import { Component, Inject } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PatientManagementWrapperService } from "@shared/services/local-services/wrapper/patient-management-wrapper.service";

@Component({
	selector: "app-delete-consultation",
	templateUrl: "./delete-consultation.component.html",
	styleUrls: ["./delete-consultation.component.scss"]
})
export class DeleteConsultationComponent extends BaseComponent {
	public isDeleting: boolean = false;

	constructor(
		private matDialogRef: MatDialogRef<DeleteConsultationComponent>,
		private patientManagementWrapperService: PatientManagementWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		@Inject(MAT_DIALOG_DATA)
		public data: any
	) {
		super();
	}

	public deleteRow() {
		this.isDeleting = true;

		if (this.data) {
			const itemIds = this.data.data.patient_admission_ids;
			this.patientManagementWrapperService
				.deleteConsultRecords(itemIds)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isDeleting = false))
				)
				.subscribe({
					next: () => {
						const successMessage = this.translocoService.translate("item_deleted_successfully", {}, "ipd");
						this.matDialogRef.close();
						this.utilityService.showSnackBarCloseLabel(successMessage);
					},
					error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
				});
		} else {
			this.isDeleting = false;
			this.matDialogRef.close();
		}
	}
}
