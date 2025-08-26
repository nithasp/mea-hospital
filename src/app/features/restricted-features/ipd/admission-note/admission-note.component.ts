import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, ViewChild } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { Observable, filter, map } from "rxjs";
import { InitialPatientAssessmentFormComponent } from "./initial-patient-assessment-form/initial-patient-assessment-form.component";
import { FormService } from "@shared/services/global-services/base/form.service";
import { ConfirmationGuard, IConfirmationGuard } from "@shared/guards/confirmation.guard";
import { PhysicalExamAndHistoryComponent } from "./physical-exam-and-history/physical-exam-and-history.component";

@Component({
	selector: "app-admission-note",
	templateUrl: "./admission-note.component.html",
	styleUrls: ["./admission-note.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdmissionNoteComponent extends BaseComponent implements OnInit, IConfirmationGuard {
	@ViewChild(InitialPatientAssessmentFormComponent)
	private _initialPatientAssessmentFormComponent: InitialPatientAssessmentFormComponent;
	@ViewChild(PhysicalExamAndHistoryComponent)
	private _physicalExamAndHistoryComponent: PhysicalExamAndHistoryComponent;

	public isSaved: boolean;
	public icon: string = "save";
	public title: string;
	public description: string = this._translocoService.translate("admission_note_save_changes_description", {}, "ipd");
	public saveButtonIcon: string = "save";

	protected activeTab: TAB = TAB.PHYSICAL_EXAM_AND_HISTORY;

	protected readonly TAB = TAB;
	protected readonly listingTabList: Array<{ key: TAB; label: string; icon: string }> = [
		{
			key: TAB.PHYSICAL_EXAM_AND_HISTORY,
			label: this._translocoService.translate("physical_exam_and_history", {}, "ipd"),
			icon: ""
		},
		{
			key: TAB.INITIAL_PATIENT_ASSESSMENT_FORM,
			label: this._translocoService.translate("initial_patient_assessment_form", {}, "ipd"),
			icon: ""
		}
	];

	constructor(
		private _translocoService: TranslocoService,
		private _companyWrapperService: CompanyWrapperService,
		private _ipdRequestStateService: IPDRequestStateService,
		private _formService: FormService,
		private _confirmationGuard: ConfirmationGuard,
		private _cdr: ChangeDetectorRef
	) {
		super();

		this._ipdRequestStateService._ipdConfig$.pipe(this.pickUntil()).subscribe(config => {
			this.saveChanges();
		});

		this._confirmationGuard.component = this;
		this._formService.setInitialFormValue({
			initialPatientAssessmentForm: {},
			physicalExamAndHistory: {}
		});
	}

	ngOnInit() {}

	public hasChanges(): boolean {
		const mergedFormValue = {
			initialPatientAssessmentForm: this._initialPatientAssessmentFormComponent?.form()?.getRawValue() ?? undefined,
			physicalExamAndHistory: this._physicalExamAndHistoryComponent?.form()?.getRawValue() ?? undefined
		};
		const isFormPristine =
			this._initialPatientAssessmentFormComponent?.form().pristine ?? this._physicalExamAndHistoryComponent?.form().pristine;

		return this._formService.justCompareValues(mergedFormValue) || isFormPristine;
	}

	public saveChanges(): void {
		if (
			this._initialPatientAssessmentFormComponent?.form()?.dirty ||
			this._initialPatientAssessmentFormComponent?.form()?.invalid
		) {
			this._initialPatientAssessmentFormComponent?.addUpdateForm();
		}

		if (
			this._physicalExamAndHistoryComponent?.form()?.dirty ||
			this._physicalExamAndHistoryComponent?.form()?.invalid
		) {
			this._physicalExamAndHistoryComponent?.addUpdateForm();
		}
	}

	protected handleClickTab(key: TAB) {
		const confirmationGuard = this._confirmationGuard.canDeactivate(this);

		if (typeof confirmationGuard === "boolean") {
			this.activeTab = key;
		} else {
			(confirmationGuard as Observable<true>).subscribe(res => {
				this.activeTab = key;
				this._cdr.markForCheck();
			});
		}
	}

	protected organizationId$: Observable<string> = this._companyWrapperService.getFirstCompanyDetails().pipe(
		filter(response => !!response.idUlid),
		map(response => response.idUlid)
	);
}

enum TAB {
	PHYSICAL_EXAM_AND_HISTORY = "PHYSICAL_EXAM_AND_HISTORY",
	INITIAL_PATIENT_ASSESSMENT_FORM = "INITIAL_PATIENT_ASSESSMENT_FORM"
}
