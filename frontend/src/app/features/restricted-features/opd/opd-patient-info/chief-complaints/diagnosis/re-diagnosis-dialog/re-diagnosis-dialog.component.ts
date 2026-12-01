import { debounceTime, distinctUntilChanged } from "rxjs";
import { groupBy } from "lodash";

import {
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Inject,
	OnInit,
	Output
} from "@angular/core";
import { FormControl } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { MatSlideToggleChange } from "@angular/material/slide-toggle";
import { BaseComponent } from "@shared/components/base/base.component";
import { DiagnosisTypeEnum } from "@shared/enums/diagnosis-type.enum";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { DiagnosisViewModel } from "@shared/models/view/chief-complaint.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";

@Component({
	selector: "app-re-diagnosis-dialog",
	templateUrl: "./re-diagnosis-dialog.component.html",
	styleUrls: ["./re-diagnosis-dialog.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReDiagnosisDialogComponent extends BaseComponent implements OnInit {
	reDiagnosisData: DiagnosisViewModel[] = [];
	currentPatientVisit: VisitViewModel;
	groupedDiagnosisData: { date: string; visitId: string; diagnoses: DiagnosisViewModel[] }[] = [];
	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			orSearches: {}
		},
		page: 1
	};

	isMyVisitToggled: boolean = false;

	selectedDiagnosis: DiagnosisViewModel[] = [];
	reDiagnosisControl = new FormControl();
	selectedDiagnosisCount: number = 0;
	diagnosisEnum = DiagnosisTypeEnum;
	@Output() addReDiagnoses = new EventEmitter<DiagnosisViewModel[]>();

	constructor(
		private opdWrapperService: OpdWrapperService,
		private utilityService: UtilityService,
		@Inject(MAT_DIALOG_DATA) public data: { patientId: string },
		private matDialogRef: MatDialogRef<ReDiagnosisDialogComponent>,
		private cdr: ChangeDetectorRef
	) {
		super();
	}

	ngOnInit() {
		this.currentPatientVisit = this.opdWrapperService.getCurrentVisit();
		this.getRediagnosisData();
		this.handleSearch();
	}

	getRediagnosisData() {
		this.diagnosisApiCall()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response && this.currentPatientVisit) {
						this.reDiagnosisData = response?.items.filter(
							item => this.currentPatientVisit.visitIdUlid !== item.patientVisitIdUlid
						);
						const groupedData = groupBy(this.reDiagnosisData, "visitId");
						this.groupedDiagnosisData = Object.keys(groupedData).map(item => {
							return { date: groupedData[item][0].visitDateTime, diagnoses: groupedData[item], visitId: item };
						});
						this.reDiagnosisData.forEach(item => {
							if (item.isLock) {
								this.selectedDiagnosisCount++;
								this.selectedDiagnosis.push(item);
							}
						});
						this.cdr.detectChanges();
					}
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	onCheckBoxClick(checked: boolean, diagnosisData: DiagnosisViewModel) {
		diagnosisData.isSelected = checked;
		if (checked) {
			this.selectedDiagnosis.push(diagnosisData);
			this.selectedDiagnosisCount++;
		} else {
			const index = this.selectedDiagnosis.findIndex(item => item.idUlid === diagnosisData.idUlid);
			if (index !== -1) {
				this.selectedDiagnosis.splice(index, 1);
				this.selectedDiagnosisCount--;
			}
		}
	}

	visitToggleChange(data: MatSlideToggleChange, isAllVisit: boolean = true) {
		this.isMyVisitToggled = isAllVisit ? !data.checked : data.checked;
		this.selectedDiagnosisCount = 0;
		this.getRediagnosisData();
	}

	onRediagnosis() {
		this.selectedDiagnosis.forEach(item => (item.idUlid = undefined));
		this.matDialogRef.close(this.selectedDiagnosis || []);
	}

	onTimelineClicked(visitId: string) {
		const target = document.getElementById("visit-id-" + visitId);
		if (target) {
			target.scrollIntoView({ behavior: "smooth", block: "start" });
		}
	}

	diagnosisApiCall = () => {
		this.pageConfig.q.filters = {
			...this.pageConfig.q.filters,
			recordedBy: this.isMyVisitToggled ? this.currentPatientVisit.doctor.idUlid : null
		};
		return this.opdWrapperService.getDiagnosisData(this.data.patientId, this.pageConfig);
	};

	handleSearch() {
		this.reDiagnosisControl.valueChanges.pipe(this.pickUntil(), debounceTime(300), distinctUntilChanged()).subscribe({
			next: response => {
				this.pageConfig.q.orSearches = {
					title: response
				};
				this.getRediagnosisData();
			}
		});
	}
}
