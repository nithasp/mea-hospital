import { finalize } from "rxjs/operators";

import { Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";
import { PatientAddictionFormModel } from "@shared/models/forms/patient-addiction.form";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { NoteAlertStateService } from "@shared/services/global-services/state/note-alert-state.service";
import { PatientHealthStatusWrapperService } from "@shared/services/local-services/wrapper/patient-health-status-wrapper.service";

@Component({
	selector: "app-addiction",
	templateUrl: "./addiction.component.html",
	styleUrls: ["./addiction.component.scss"]
})
export class AddictionComponent extends BaseComponent implements OnInit, OnChanges {
	@Input() patientId: string;
	@Input() isReload: boolean = false;
	patientAddictionData: PatientAddictionFormModel[] = [];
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
			this.getPatientAddiction();
		}

		if (changes && changes["isReload"] && !changes["isReload"].firstChange) {
			this.getPatientAddiction();
		}
	}

	ngOnInit(): void {
		this.handleDrawerEvent();
		this.getPatientAddiction();
	}

	handleDrawerEvent() {
		this.noteAlertStateService.onClickDrawerToggle$.pipe(this.pickUntil()).subscribe({
			next: response => {
				this.patientId = response.patientId;
				this.getPatientAddiction();
			}
		});
	}

	getPatientAddiction() {
		if (!this.patientId) {
			return;
		}
		this.isLoading = true;
		this.patientHealthStatusWrapperService
			.getPatientAddiction(this.patientId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					if (!response) return;
					this.patientAddictionData = [];
					response.items.map(item => {
						this.patientAddictionData.push(PatientAddictionFormModel.mapFromViewModel(item));
					});
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
