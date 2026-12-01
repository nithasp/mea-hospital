import { Component, EventEmitter, Inject, OnInit, Output } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { MatSlideToggleChange } from "@angular/material/slide-toggle";
import { BaseComponent } from "@shared/components/base/base.component";
import { DiagnosisTypeEnum } from "@shared/enums/diagnosis-type.enum";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { DiagnosisViewModel } from "@shared/models/view/chief-complaint.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";

import { DiagnosisHistoryView, DiagnosisVisitHistoryView } from "./re-diagnosis.view";
import { FormControl } from "@angular/forms";
import { finalize, of, switchMap, tap } from "rxjs";
import { IDiagnosisVisitHistory } from "@shared/models/interfaces/http/IDiagnosisVisitHistory";

@Component({
	selector: "app-re-diagnosis",
	templateUrl: "./re-diagnosis.component.html",
	styleUrls: ["./re-diagnosis.component.scss"]
})
export class ReDiagnosisComponent extends BaseComponent implements OnInit {
	currentPatientVisit: VisitViewModel;
	groupedDiagnosisData: DiagnosisVisitHistoryView[] = [];
	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			orSearches: {}
		},
		page: 1
	};

	isLoading: boolean = false;

	selectedDiagnosis: DiagnosisHistoryView[] = [];
	diagnosisEnum = DiagnosisTypeEnum;
	search = new FormControl("");

	@Output() addReDiagnoses = new EventEmitter<DiagnosisViewModel[]>();

	isMyVisitToggled: boolean;
	public visit_uuid:any;

	constructor(
		private opdWrapperService: OpdWrapperService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			patientId: string;
			onReDiagnosisClicked: (data: any) => void;
		},
		private matDialogRef: MatDialogRef<ReDiagnosisComponent>,
		private opdRequestStateService: OPDRequestStateService
	) {
		super();
	}

	ngOnInit() {
		this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
			if (res) this.currentPatientVisit = res;
		});

		this.search.valueChanges
			.pipe(
				this.formControlChangePickUntil(),
				switchMap(() => this.fetchDiagnosisData())
			)
			.subscribe();
	}

	fetchDiagnosisData = () => {
		this.isLoading = true;
		return of(this.data.patientId).pipe(
			switchMap(patientId =>
				this.opdWrapperService.getDiagnosisByPatientUUID(patientId, {
					search: this.search.value || ""
				})
			),
			finalize(() => (this.isLoading = false)),
			this.pickUntil(),
			tap((data: IDiagnosisVisitHistory[]) => {
        this.groupedDiagnosisData = data.filter(visitItem => Number(visitItem.visit_no) != this.currentPatientVisit.visitId).map(DiagnosisVisitHistoryView.mapFromHttpModel);
			})
		);
	};

	onCheckBoxClick(checked: boolean, diagnosisData: DiagnosisHistoryView) {
		if (checked) {
			this.selectedDiagnosis.push(diagnosisData);
		} else {
			const index = this.selectedDiagnosis.findIndex(item => item.diagnosisId === diagnosisData.diagnosisId);
			if (index !== -1) {
				this.selectedDiagnosis.splice(index, 1);
			}
		}
	}

	onRediagnosis() {
		for (const diagnosis of this.selectedDiagnosis) {
			this.data.onReDiagnosisClicked({
				medical_parent_code_name: diagnosis.medicalParentCodeName,
				master_code_id: diagnosis.medicalCodeId,
				master_code_name_id: diagnosis.medicalCodeNameId,
				master_code_name: diagnosis.medicalCodeName
			});
		}
		this.selectedDiagnosis = [];
		this.matDialogRef.close([]);
	}

	onTimelineClicked(visitId: string) {
		const target = document.getElementById("visit-id-" + visitId);
		if (target) {
			target.scrollIntoView({ behavior: "smooth", block: "start" });
		}
		this.isLoading = true;
		this.visit_uuid = visitId;
		this.opdWrapperService.getDiagnosisByPatientUUID(this.data.patientId, {
			search: this.search.value || "" , visit_uuid: this.visit_uuid
		}).subscribe ({
			next: response => {
				this.groupedDiagnosisData = response.map(DiagnosisVisitHistoryView.mapFromHttpModel);
				this.isLoading = false;
			},
			error: error => {
				this.isLoading = false;
				console.error("error", error);
			}
		});
		
	}

	diagnosisApiCall = () => {
		this.pageConfig.q.filters = {
			...this.pageConfig.q.filters
		};
		return this.opdWrapperService.getDiagnosisData(this.data.patientId, this.pageConfig);
	};

	visitToggleChange($event: MatSlideToggleChange, isAllVisit?: any) {
		// this.isMyVisitToggled = isAllVisit ? !data.checked : data.checked;
		// this.selectedDiagnosisCount = 0;
		// this.getRediagnosisData();
	}

	closeDialog() {
		this.matDialogRef.close([]);
	}
}
