import { finalize } from "rxjs/operators";

import { Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PatientVaccinationFormModel } from "@shared/models/forms/patient-vaccination.form";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PatientHealthStatusWrapperService } from "@shared/services/local-services/wrapper/patient-health-status-wrapper.service";

@Component({
	selector: "app-vaccination-history-dialog",
	templateUrl: "./vaccination-history-dialog.component.html",
	styleUrls: ["./vaccination-history-dialog.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class VaccinationHistoryDialogComponent extends BaseComponent implements OnInit {
	vaccinationHistoryData: PatientVaccinationFormModel[] = [];
	isLoading: boolean = false;

	constructor(
		private patientHealthStatusWrapperService: PatientHealthStatusWrapperService,
		private utilityService: UtilityService,
		@Inject(MAT_DIALOG_DATA) public data: { patientId: string }
	) {
		super();
	}

	ngOnInit(): void {
		this.getVaccinationHistory();
	}

	getVaccinationHistory() {
		if (!this.data.patientId) {
			return;
		}
		this.isLoading = true;
		this.patientHealthStatusWrapperService
			.getPatientVaccination(this.data.patientId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					if (!response.items?.length) return;
					response.items.map(item => {
						this.vaccinationHistoryData.push(PatientVaccinationFormModel.mapFromViewModel(item));
					});
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
