import { finalize } from "rxjs/operators";

import { Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PatientChronicDiseaseFormModel } from "@shared/models/forms/patient-chronic-disease.form";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { NoteAlertStateService } from "@shared/services/global-services/state/note-alert-state.service";
import { PatientHealthStatusWrapperService } from "@shared/services/local-services/wrapper/patient-health-status-wrapper.service";

@Component({
	selector: "app-past-history",
	templateUrl: "./past-history.component.html",
	styleUrls: ["./past-history.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class PastHistoryComponent extends BaseComponent implements OnInit, OnChanges {
	@Input() patientId: string;
	@Input() isReload: boolean = false;
	chronicDiseaseData: PatientChronicDiseaseFormModel[] = [];
	isLoading = false;

	constructor(
		private noteAlertStateService: NoteAlertStateService,
		private patientHealthStatusWrapperService: PatientHealthStatusWrapperService,
		private utilityService: UtilityService
	) {
		super();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (
			changes &&
			changes["patientId"] &&
			!changes["patientId"].firstChange &&
			changes["patientId"]?.currentValue !== changes["patientId"]?.previousValue
		) {
			this.patientId = changes["patientId"].currentValue;
			this.getPatientPastHistory();
		}

		if (changes && changes["isReload"] && !changes["isReload"].firstChange) {
			this.getPatientPastHistory();
		}
	}

	ngOnInit(): void {
		this.handleDrawerEvent();
		this.getPatientPastHistory();
	}

	handleDrawerEvent() {
		this.noteAlertStateService.onClickDrawerToggle$.pipe(this.pickUntil()).subscribe({
			next: response => {
				this.patientId = response.patientId;
				this.getPatientPastHistory();
			}
		});
	}

	getPatientPastHistory() {
		if (!this.patientId) {
			return;
		}
		this.isLoading = true;
		this.patientHealthStatusWrapperService
			.getPatientPastHistory(this.patientId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					if (!response) return;
					this.chronicDiseaseData = [];
					response.items.map(item => {
						this.chronicDiseaseData.push(PatientChronicDiseaseFormModel.mapFromViewModel(item));
					});
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
