import { finalize, Observable } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { getUTCStartOfDay } from "@shared/functions/date.functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-delete-patient",
	templateUrl: "./delete-patient-dialog.component.html",
	styleUrls: ["./delete-patient-dialog.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class DeletePatientDialogComponent extends BaseComponent implements OnInit {
	isDeleting: boolean;
	reasonControl = new FormControl("", Validators.required);
	visitsList: number[];
	isFetchingAppointments = false;

	constructor(
		private matDialogRef: MatDialogRef<DeletePatientDialogComponent>,
		private utilityService: UtilityService,
		private appointmentWrapperService: AppointmentWrapperService,
		private router: Router,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			description: Observable<string> | null;
			status: StatusEnum;
			title: Observable<string> | null;
			icon: string;
			patientId: string;
			successMsg: string;
			appointmentTypes: number[];
			visitStatuses: number[];
			organizationId: string;
		}
	) {
		super();
	}

	ngOnInit() {
		this.getPatientVisits();
	}

	getPatientVisits() {
		const filters: ICommonFilters = {
			q: {
				filters: {
					patientId: this.data?.patientId,
					visitStatuses: this.data.visitStatuses
				}
			}
		};
		this.isFetchingAppointments = true;
		this.appointmentWrapperService
			.getVisits(this.data.organizationId, filters)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isFetchingAppointments = false))
			)
			.subscribe({
				next: response => {
					if (response.items.length) this.visitsList = response.items.map(item => item.visitId);
				}
			});
	}

	onDeleteClicked(result: boolean) {
		if (result) {
			this.matDialogRef.close(this.reasonControl.value);
		}
	}

	navigateToAppointmentList() {
		this.router.navigate([], { state: { patientId: this.data?.patientId } }).then(result => {
			window.open(`registration/patient-list/appointment?patientId=${this.data?.patientId}`, "_blank");
		});
	}
}
