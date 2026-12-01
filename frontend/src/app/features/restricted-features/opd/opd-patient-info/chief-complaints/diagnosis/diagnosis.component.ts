import { EMPTY, Observable } from "rxjs";
import { DiagnosisCardComponent } from "src/app/features/restricted-features/opd/opd-patient-info/chief-complaints/diagnosis/diagnosis-card/diagnosis-card.component";
import { ReDiagnosisDialogComponent } from "src/app/features/restricted-features/opd/opd-patient-info/chief-complaints/diagnosis/re-diagnosis-dialog/re-diagnosis-dialog.component";

import { DOCUMENT } from "@angular/common";
import { ChangeDetectorRef, Component, Inject, Input, OnInit, Renderer2, ViewChild } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DIALOG_WIDTH_XL } from "@shared/constants/utility";
import { DiagnosisTypeEnum } from "@shared/enums/diagnosis-type.enum";
import { IcdCodeTypeEnum } from "@shared/enums/icd-type.enum";
import { DiagnosisForm, DiagnosisFormModel } from "@shared/models/forms/diagnosis.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { DiagnosisPayload } from "@shared/models/payload/diagnosis.payload";
import { DiagnosisViewModel } from "@shared/models/view/chief-complaint.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { GroupSelectSearchFormModel } from "@ui/controls/group-select-search/group-select-search.form";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { DoctorNoteComponent } from "../doctor-note/doctor-note.component";

@Component({
	selector: "app-diagnosis",
	templateUrl: "./diagnosis.component.html",
	styleUrls: ["./diagnosis.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class DiagnosisComponent extends BaseComponent implements OnInit {
	@ViewChild("diagnosisCardRef") diagnosisCardRef: DiagnosisCardComponent;

	@Input() diagnosisData: DiagnosisViewModel;

	currentIcdType: string = IcdCodeTypeEnum.ICD10;
	visitId: string;
	patientId: string;
	deletedDiagnosisData: string[] = [];

	@ViewChild("doctorNoteComponentRef") doctorNoteComponentRef: DoctorNoteComponent;
	isIcdSearchDisabled = false;
	localDiagnosisData: DiagnosisViewModel[] = [];
	locallyAddedDiagnosisData: DiagnosisFormModel[] = [];
	isReset = true;
	otherDiagnosisForm: FormArray<FormGroup<DiagnosisForm>> = [] as any;
	showFavoriteDiagnosis: boolean = false;
	diagnosisFormArray: FormArray<FormGroup<DiagnosisForm>> = new FormArray<FormGroup<DiagnosisForm>>([]);
	isPrincipalDiagnosisSelected: boolean = false;
	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			orSearches: {}
		},
		page: 1
	};

	codeTypes: Array<AutoCompleteOption<any>> = [
		{
			id: "10",
			value: "ICD 10",
			displayValue$: this.translocoService.selectTranslate("ICD 10", {}, "opd"),
			data: null
		},
		{
			id: "9",
			value: "ICD 9",
			displayValue$: this.translocoService.selectTranslate("ICD 9", {}, "opd"),
			data: null
		}
	];

	icdCodes = (pageConfig: ICommonFilters, search: string): Observable<Array<AutoCompleteOption<any>>> => {
		if (!search) {
			return EMPTY;
		}
		pageConfig.q = {
			...pageConfig.q,
			filters: {
				...pageConfig.q.filters,
				icdType: this.currentIcdType
			},
			orSearches: {
				...pageConfig.q.orSearches,
				code: search,
				name: search,
				thaiName: search
			}
		};
		return !this.showFavoriteDiagnosis
			? this.opdWrapperService.getAutocompleteIcd(pageConfig)
			: this.opdWrapperService.getFavoriteIcdCodesAutoComplete(pageConfig);
	};

	constructor(
		private matDialog: MatDialog,
		private utilityService: UtilityService,
		private formBuilder: FormBuilder,
		private translocoService: TranslocoService,
		private opdWrapperService: OpdWrapperService,
		private activatedRoute: ActivatedRoute,
		private cdr: ChangeDetectorRef,
		@Inject(DOCUMENT) private document: Document,
		private renderer: Renderer2
	) {
		super();
	}

	ngOnInit() {
		this.visitId = this.opdWrapperService.getCurrentVisit()?.visitIdUlid;
		this.patientId = this.activatedRoute?.snapshot?.parent?.params["patientId"];
		this.initiateComponent();
		this.getDiagnosisData();
		this.addOverlayToolTip();
	}

	initiateComponent() {
		this.otherDiagnosisForm = this.formBuilder.array<FormGroup<DiagnosisForm>>([]);
	}

	getDiagnosisData() {
		this.pageConfig.q.filters = {
			patientVisitIdUlid: this.visitId
			// isActivated: true
		};
		this.localDiagnosisData = [];
		this.locallyAddedDiagnosisData = [];
		this.opdWrapperService
			.getDiagnosisData(this.patientId, this.pageConfig)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response.items.length) {
						this.localDiagnosisData = response?.items;
						this.locallyAddedDiagnosisData = response?.items.map(item => {
							const data = DiagnosisFormModel.mapFormViewModel(item);
							data.isCurrent = true;
							return data;
						});
						this.patchValue();
					}
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	deletedDiagnosis(data: { index: number; diagnosisFormValue: DiagnosisFormModel }) {
		if (!data) return;
		if (data.diagnosisFormValue?.idUlid) {
			this.deletedDiagnosisData.push(data.diagnosisFormValue.idUlid);
		}
		this.locallyAddedDiagnosisData.splice(data.index as number, 1);
		this.diagnosisFormArray.removeAt(data.index);
		this.checkIsPrincipalDiagnosisSelected();
	}

	patchValue() {
		if (this.locallyAddedDiagnosisData) {
			this.diagnosisFormArray = new FormArray<FormGroup<DiagnosisForm>>([]);
			this.locallyAddedDiagnosisData.map(item => {
				const formGroup = this.formBuilder.group(new DiagnosisForm());
				formGroup.patchValue(item);
				this.diagnosisFormArray.push(formGroup);
			});
			this.checkIsPrincipalDiagnosisSelected();
			this.diagnosisCardRef.checkIsPrincipalDiagnosisSelected();
		}
	}

	openReDiagnosisDialog() {
		this.matDialog
			.open(ReDiagnosisDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH_XL,
				data: { patientId: this.patientId }
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (data: DiagnosisViewModel[]) => {
					if (!data.length) return;
					data.forEach(item => {
						if (
							item.diagnosisTypeValue === DiagnosisTypeEnum.PRINCIPLE_DIAGNOSIS &&
							this.isPrincipalDiagnosisSelected
						) {
							this.utilityService.showSnackBarCloseLabel(
								this.translocoService.translate("There is already Principal Diagnosis Selected", {}, "opd")
							);
						} else {
							this.updateDiagnosisDataLocally(item);
						}
					});
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	onAddDiagnosis() {
		const formValue = this.diagnosisCardRef?.getFormValue();
		const isDiagnosisTypeEmpty = formValue.filter(item => !item.diagnosisType);
		if (isDiagnosisTypeEmpty.length) {
			this.utilityService.showSnackBarCloseLabel(`Please enter diagnosis type.`);
			return;
		}
		this.isIcdSearchDisabled = false;
	}

	onIcdTypeSelect(data: GroupSelectSearchFormModel) {
		this.currentIcdType = data?.selectedItemId as string;
	}

	onIcdDiagnosisSelect(data: AutoCompleteOption<any> | AutoCompleteOption<any>[]) {
		if (!data) return;
		this.addDiagnosisLocally(data);
	}

	onFavoritesClick() {
		this.showFavoriteDiagnosis = !this.showFavoriteDiagnosis;
		this.resetDiagnosis();
	}

	handleFavoriteDiagnosis(data: AutoCompleteOption<any> | Array<AutoCompleteOption<any>>, event?: any) {
		event.stopPropagation();
		const obs$ = !this.showFavoriteDiagnosis
			? this.opdWrapperService.addFavouriteIcdCode({ icdId: (data as AutoCompleteOption<any>).id })
			: this.opdWrapperService.deleteFavoriteIcdCode((data as AutoCompleteOption<any>).id as number);

		obs$.pipe(this.pickFirstOrUntil()).subscribe({
			next: () => {
				this.resetDiagnosis();
			}
		});
	}

	addDiagnosisLocally(data: AutoCompleteOption<any> | AutoCompleteOption<any>[]) {
		const dataValue: DiagnosisViewModel = {
			showNote: false,
			icdType: this.currentIcdType,
			isLock: false,
			title: (data as AutoCompleteOption<any>)?.data.code + " " + (data as AutoCompleteOption<any>)?.value
		} as DiagnosisViewModel;

		this.updateDiagnosisDataLocally(dataValue);
		this.checkIsPrincipalDiagnosisSelected();
		this.resetDiagnosis();
		this.isIcdSearchDisabled = true;
	}

	addDiagnosisFromPrevious(diagnosisData: DiagnosisViewModel[]) {
		// if (diagnosisData.length) {
		//   diagnosisData.
		// }
	}

	updateDiagnosisDataLocally(dataValue: DiagnosisViewModel) {
		this.locallyAddedDiagnosisData.push(DiagnosisFormModel.mapFormViewModel(dataValue));
		const formGroup = this.formBuilder.group<DiagnosisForm>(new DiagnosisForm());
		formGroup.patchValue(DiagnosisFormModel.mapFormViewModel(dataValue));
		this.diagnosisFormArray.push(formGroup);
	}

	saveDiagnosis() {
		const formValue = this.diagnosisCardRef?.getFormValue();
		const payload = DiagnosisPayload.mapForPayload(formValue as DiagnosisFormModel[], this.deletedDiagnosisData);
		return this.opdWrapperService.addDiagnosisData(this.visitId, payload);
	}

	resetDiagnosis() {
		this.isReset = !this.isReset;
	}

	checkIsPrincipalDiagnosisSelected() {
		const data = this.diagnosisFormArray.controls.find(
			item => item.controls.diagnosisTypeValue.value === DiagnosisTypeEnum.PRINCIPLE_DIAGNOSIS
		);
		if (data) this.isPrincipalDiagnosisSelected = true;
		else this.isPrincipalDiagnosisSelected = false;
	}

	addOverlayToolTip() {
		this.renderer.addClass(this.document.body, "tooltip-overlay-container");
	}

	removeOverlayToolTip() {
		this.renderer.removeClass(this.document.body, "tooltip-overlay-container");
	}

	override ngOnDestroy() {
		this.removeOverlayToolTip();
		super.ngOnDestroy();
	}
}
