import { Component, EventEmitter, Inject, OnInit, Output } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { MatSlideToggleChange } from "@angular/material/slide-toggle";
import { BaseComponent } from "@shared/components/base/base.component";
import { DiagnosisTypeEnum } from "@shared/enums/diagnosis-type.enum";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { DiagnosisViewModel } from "@shared/models/view/chief-complaint.view";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";

import { DiagnosisHistoryView, DiagnosisVisitHistoryView } from "./re-diagnosis.view";
import { FormControl } from "@angular/forms";
import { filter, finalize, of, switchMap, tap } from "rxjs";
import { IDiagnosisVisitHistory } from "@shared/models/interfaces/http/IDiagnosisVisitHistory";
import { CommonModule } from "@angular/common";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { PatientReviewComponent } from "@shared/components/feature/patient-review/patient-review.component";
import { MatMenuModule } from "@angular/material/menu";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BlockActionDetailComponent } from "@ui/blocks/block-action-detail/block-action-detail.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { AppointmentHttpService } from "@shared/services/local-services/http/appointment-http.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";

@Component({
	selector: "app-re-diagnosis",
	templateUrl: "./re-diagnosis.component.html",
	styleUrls: ["./re-diagnosis.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		InputSlideToggleComponent,
		InputCheckboxComponent,
		PatientReviewComponent,
		MatMenuModule,
		ButtonComponent,
		IconComponent,
		LoaderContentComponent,
		BlockEmptyComponent,
		IsEmptyPipe,
		BlockActionDetailComponent,
		TextBadgeComponent,
		InputTextComponent,
		CommonDatePipe,
		DialogComponent
	],
	providers: [AppointmentWrapperService, AppointmentHttpService, { provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class ReDiagnosisComponent extends BaseComponent implements OnInit {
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

	patientUlid: string;
	visitUlid: string;

	constructor(
		private opdWrapperService: OpdWrapperService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			patientId: string;
			onReDiagnosisClicked: (data: any) => void;
		},
		private matDialogRef: MatDialogRef<ReDiagnosisComponent>,
		private _IPDRequestStateService: IPDRequestStateService
	) {
		super();
	}

	ngOnInit() {
		this._IPDRequestStateService._currentIPDAdmission$.pipe(filter(Boolean), this.pickFirstOrUntil()).subscribe(res => {
			this.patientUlid = res.patient_uuid;
			this.visitUlid = res.visit_uuid;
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
				this.groupedDiagnosisData = data.map(DiagnosisVisitHistoryView.mapFromHttpModel);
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
		this.visitUlid = visitId;
		this.opdWrapperService
			.getDiagnosisByPatientUUID(this.data.patientId, {
				search: this.search.value || "",
				visit_uuid: this.visitUlid
			})
			.subscribe({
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
