import { finalize } from "rxjs/operators";

import { Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PatientVaccinationFormModel } from "@shared/models/forms/patient-vaccination.form";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { NoteAlertStateService } from "@shared/services/global-services/state/note-alert-state.service";
import { PatientHealthStatusWrapperService } from "@shared/services/local-services/wrapper/patient-health-status-wrapper.service";

@Component({
	selector: "app-patient-vaccination",
	templateUrl: "./patient-vaccination.component.html",
	styleUrls: ["./patient-vaccination.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class PatientVaccinationComponent extends BaseComponent implements OnInit, OnChanges {
	@Input() patientId: string;
	@Input() isReload: boolean = false;
	vaccinationData: PatientVaccinationFormModel[] = [];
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
			this.getPatientVaccination();
		}

		if (changes && changes["isReload"] && !changes["isReload"].firstChange) {
			this.getPatientVaccination();
		}
	}

	ngOnInit(): void {
		this.handleDrawerEvent();
		this.getPatientVaccination();
	}

	handleDrawerEvent() {
		this.noteAlertStateService.onClickDrawerToggle$.pipe(this.pickUntil()).subscribe({
			next: response => {
				this.patientId = response.patientId;
				this.getPatientVaccination();
			}
		});
	}

	getPatientVaccination() {
		if (!this.patientId) {
			return;
		}
		this.isLoading = true;
		this.patientHealthStatusWrapperService
			.getPatientVaccination(this.patientId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.vaccinationData = [];
					if (!response.items?.length) return;
					response.items.map(item => {
						this.vaccinationData.push(PatientVaccinationFormModel.mapFromViewModel(item));
					});
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
