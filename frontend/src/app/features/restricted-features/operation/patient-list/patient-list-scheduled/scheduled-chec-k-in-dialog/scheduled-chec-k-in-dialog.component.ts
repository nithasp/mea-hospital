import { finalize } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";
import { ORScheduleStatusEnum } from "@shared/enums/or-request.enum";

@Component({
	selector: "app-scheduled-chec-k-in-dialog",
	templateUrl: "./scheduled-chec-k-in-dialog.component.html",
	styleUrls: ["./scheduled-chec-k-in-dialog.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "operation" }]
})
export class ScheduledChecKInDialogComponent extends BaseComponent implements OnInit {
	public room: String;
	public isLoading: boolean = false;
	constructor(
		private matDialogRef: MatDialogRef<ScheduledChecKInDialogComponent>,
		private orPatientListWrapperService: ORPatientListWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private router: Router,
		@Inject(MAT_DIALOG_DATA) public data: any
	) {
		super();
	}
	ngOnInit(): void {
		this.room = this.data.checkInData.room_ids.map((data: any) => data.room_info.room_name);
	}
	public onCheckIn() {
		this.isLoading = true;
    const payload = { status: this.data.patientJourneyHistory?.find((x: any) => x.value === ORScheduleStatusEnum.PENDING_CHECK_IN)?.id };
		this.orPatientListWrapperService
			.orRequestCheckIn(this.data.checkInData.id, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					this.matDialogRef.close(false);
					const confirmedMessage = this.translocoService.translate("or_scheduled_checked_in_msg", {}, "operation");
					this.utilityService.showSnackBarCloseLabel(confirmedMessage);
					this.router.navigateByUrl(`/operation/operation/patient-list/scheduled`);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public statusForPriority: Map<string, string> = new Map(
		Object.entries({
			Normal: "cyan",
			Urgent: "yellow",
			Emergency: "error"
		})
	);

	viewClicked(id: number) {
		this.router.navigateByUrl(`/operation/operation/patient-list/request/${id}/view`);
		this.matDialogRef.close(false);
	}
}
