import { Observable } from "rxjs";
import { finalize } from "rxjs/operators";

import { Component, Inject } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { VisitCancelPayload } from "@shared/models/payload/appointment.payload";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";

@Component({
	selector: "app-cancel-visit-dialog",
	templateUrl: "./cancel-visit-dialog.component.html",
	styleUrls: ["./cancel-visit-dialog.component.scss"]
})
export class CancelVisitDialogComponent extends BaseComponent {
	reasonControl = new FormControl("", Validators.required);
	isCanceling = false;

	constructor(
		private matDialogRef: MatDialogRef<CancelVisitDialogComponent>,
		private appointmentWrapperService: AppointmentWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			cancelVisitChips: IChipSet[];
			description: Observable<string>;
		}
	) {
		super();
	}

	onDeleteClicked(result: boolean) {
		this.isCanceling = true;
		const cancelAppointmentPayload = {
			visitIds: this.data.cancelVisitChips.map(visit => visit.id),
			reason: this.reasonControl.value
		} as VisitCancelPayload;
		this.appointmentWrapperService
			.cancelPatientAppointments(cancelAppointmentPayload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isCanceling = false;
				})
			)
			.subscribe({
				next: response => {
					if (response) {
						this.matDialogRef.close(this.reasonControl.value);
					}
				},
				error: err => {
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}
}
