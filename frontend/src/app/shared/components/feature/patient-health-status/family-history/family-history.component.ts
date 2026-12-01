import { finalize } from "rxjs/operators";

import { Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";
import { RelatedPersonTypeEnum } from "@shared/enums/related-person-type.enum";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { NoteAlertStateService } from "@shared/services/global-services/state/note-alert-state.service";
import { PatientHealthStatusWrapperService } from "@shared/services/local-services/wrapper/patient-health-status-wrapper.service";

@Component({
	selector: "app-family-history",
	templateUrl: "./family-history.component.html",
	styleUrls: ["./family-history.component.scss"]
})
export class FamilyHistoryComponent extends BaseComponent implements OnInit, OnChanges {
	@Input() patientId: string;
	@Input() isReload: boolean = false;
	isLoading = false;
	diseaseOfFather: string[] = [];
	diseaseOfOther: string[] = [];
	diseaseOfSibling: string[] = [];
	diseaseOfMother: string[] = [];
	note: string;
	diseaseByRelation: { [key: string]: string[] } = {
		[RelatedPersonTypeEnum.FATHER]: this.diseaseOfFather,
		[RelatedPersonTypeEnum.MOTHER]: this.diseaseOfMother,
		[RelatedPersonTypeEnum.SIBLINGS]: this.diseaseOfSibling,
		[RelatedPersonTypeEnum.OTHER]: this.diseaseOfOther
	};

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
		this.noteAlertStateService.onClickDrawerToggle$.pipe().subscribe({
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
			.getFamilyHistory(this.patientId)
			.pipe(
				this.pickUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.note = response?.note;
					this.diseaseOfFather = [];
					this.diseaseOfMother = [];
					this.diseaseOfSibling = [];
					this.diseaseOfOther = [];
					this.diseaseByRelation = {
						[RelatedPersonTypeEnum.FATHER]: this.diseaseOfFather,
						[RelatedPersonTypeEnum.MOTHER]: this.diseaseOfMother,
						[RelatedPersonTypeEnum.SIBLINGS]: this.diseaseOfSibling,
						[RelatedPersonTypeEnum.OTHER]: this.diseaseOfOther
					};
					response.patientFamilyHistoryDetails.forEach(item => {
						const relationLabel = item.patientRelation.label;
						if (this.diseaseByRelation.hasOwnProperty(relationLabel)) {
							this.diseaseByRelation[relationLabel].push(item.title);
						}
					});
				}
			});
	}
}
