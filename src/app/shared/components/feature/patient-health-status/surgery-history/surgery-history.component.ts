import { finalize } from "rxjs/operators";

import { Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PatientSurgeryHistoryFormModel } from "@shared/models/forms/patient-surgery-history.form";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { NoteAlertStateService } from "@shared/services/global-services/state/note-alert-state.service";
import { PatientHealthStatusWrapperService } from "@shared/services/local-services/wrapper/patient-health-status-wrapper.service";

@Component({
	selector: "app-surgery-history",
	templateUrl: "./surgery-history.component.html",
	styleUrls: ["./surgery-history.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class SurgeryHistoryComponent extends BaseComponent implements OnInit, OnChanges {
	@Input() patientId: string;
	@Input() isReload: boolean = false;
	surgeryHistoryData: PatientSurgeryHistoryFormModel[] = [];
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
			this.getSurgeryHistory();
		}

		if (changes && changes["isReload"] && !changes["isReload"].firstChange) {
			this.getSurgeryHistory();
		}
	}

	ngOnInit(): void {
		this.handleDrawerEvent();
		this.getSurgeryHistory();
	}

	handleDrawerEvent() {
		this.noteAlertStateService.onClickDrawerToggle$.pipe(this.pickUntil()).subscribe({
			next: response => {
				this.patientId = response.patientId;
				this.getSurgeryHistory();
			}
		});
	}

	getSurgeryHistory() {
		if (!this.patientId) {
			return;
		}
		this.surgeryHistoryData = [];
		this.isLoading = true;
		this.patientHealthStatusWrapperService
			.getSurgeryHistory(this.patientId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.surgeryHistoryData = [];
					if (!response.items?.length) return;
					response.items.map(item => {
						this.surgeryHistoryData.push(PatientSurgeryHistoryFormModel.mapFromViewModel(item));
					});
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
