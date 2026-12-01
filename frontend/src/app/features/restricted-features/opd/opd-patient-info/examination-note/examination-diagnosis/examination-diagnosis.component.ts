import { EMPTY, finalize } from "rxjs";

import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH_XL } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { DiagnosisForm } from "@shared/models/forms/examination-note.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IDiagnosis } from "@shared/models/interfaces/http/IExaminationNote";
import { MedicalCodeParentViewModel } from "@shared/models/view/medical-code-parent.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { GroupSelectSearchComponent } from "@ui/controls/group-select-search/group-select-search.component";
import { GroupSelectSearchFormModel } from "@ui/controls/group-select-search/group-select-search.form";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { ReDiagnosisComponent } from "./re-diagnosis/re-diagnosis.component";

@Component({
	selector: "app-examination-diagnosis",
	templateUrl: "./examination-diagnosis.component.html",
	styleUrls: ["./examination-diagnosis.component.scss"]
})
export class ExaminationDiagnosisComponent extends BaseComponent implements OnInit {
	@Input() classRoot: string;
	@Input() diagnosisForms: FormArray<FormGroup<DiagnosisForm>>;
	@ViewChild("groupSelectComponent") groupSelectComponent: GroupSelectSearchComponent;

	public isDiagnosisEnumLoading: boolean = false;
	public diagnosisTypes: AutoCompleteOption<any>[] = [];
	public medicalCodeParent: AutoCompleteOption<MedicalCodeParentViewModel>[] = [];
	public selectedMedicalCodeParentId: number;
	public resetMedicalCodeChild: boolean = false;
	public favoriteList: any[] = [];
	visitId: string;
	patientId: string;
	public isViewOnly: boolean = false;

	constructor(
		private sharedWrapperService: SharedWrapperService,
		private utilityService: UtilityService,
		private fb: FormBuilder,
		private matDialog: MatDialog,
		private opdRequestStateService: OPDRequestStateService,
		private translocoService: TranslocoService,
		private opdWrapperService: OpdWrapperService,
		private activatedRoute: ActivatedRoute
	) {
		super();
	}

	ngOnInit() {
		this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"];
		this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
			if (res) {
				this.visitId = res?.visitIdUlid;
			}
      if (res?.isBillPaid) this.isViewOnly = true;
		});
		this.patientId = this.activatedRoute?.snapshot?.parent?.params["patientId"];
		this.getEnumData();
		this.getMedicalCodeParent();
		this.getFavorites();
	}

	private getFavorites() {
		this.opdWrapperService.getAllFavorites().subscribe({
			next: response => {
				this.favoriteList = response.data;
			},
			error: error => {
				console.error("Error updating favourite status", error);
			}
		});
	}

	private getEnumData() {
		const filters = {
			enum_type: EnumTypesApiEnum.DIAGNOSIS
		};

		this.sharedWrapperService
			.getEnumType(filters)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isDiagnosisEnumLoading = false))
			)
			.subscribe({
				next: response => {
					this.diagnosisTypes = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private getMedicalCodeParent() {
		let filters: any = {
			page_no: 1,
			page_size: DEFAULT_PAGE_SIZE
		};

		this.sharedWrapperService
			.getAuoCompleteMedicalCodeParentName(filters)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: any) => {
					this.medicalCodeParent = response?.content ?? [];
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public medicalCodeChildApi = (filter: ICommonFiltersV2 | any) => {
		filter = {
			...filter,
			is_active: 1,
			parent_id: this.selectedMedicalCodeParentId,
			search_in: "code_id,english_name,regional_name,keywords"
		};
		return this.selectedMedicalCodeParentId
			? this.sharedWrapperService.getAuoCompleteMedicalCodeChildList(filter)
			: EMPTY;
	};

	public medicalCodeChanged(selectedValue: GroupSelectSearchFormModel) {
		this.resetMedicalCodeChild = !this.resetMedicalCodeChild;
		this.selectedMedicalCodeParentId = Number(selectedValue.selectedItemId);
	}

	getMedicalParentCode(id: number): any {
		const selectedParent = this.medicalCodeParent.find(parent => parent.id === id);
		return selectedParent ? selectedParent.value : "Unknown";
	}

	public onChildSelect(selectedValue: any): void {
		if (!selectedValue) return;

		this.addNewDiagnosis({
			medical_parent_code_id: selectedValue.data.master_code_id,
			master_code_id: selectedValue.id,
			master_code_name_id: selectedValue.value,
			master_code_name: selectedValue.thaiValue
		});
		if (this.groupSelectComponent) {
			this.groupSelectComponent.clearSelectionHandler();
		}
	}

	public addNewDiagnosis(data: any): void {
		if (!data) return;

		const masterCodeName = data.medical_parent_code_name || this.getMedicalParentCode(data.medical_parent_code_id);

		const newDiagnosisGroup = this.fb.group<DiagnosisForm>({
			diagnosis_id: new FormControl(null),
			diagnosis_type_id: new FormControl(null, [Validators.required]),
			diagnosis_type_name: new FormControl(null),
			medical_parent_name: new FormControl(masterCodeName as string),
			medical_code_id: data.master_code_id,
			medical_code_name_id: data.master_code_name_id,
			medical_code_name: data.master_code_name,
			note: new FormControl(""),
			is_favourite: new FormControl(false),
			is_locked: new FormControl(false),
			updated_by: new FormControl(null),
			updated_at: new FormControl(null)
		});

		this.diagnosisForms.insert(0, newDiagnosisGroup);
	}

	removeDiagnosis(index: number) {
		this.diagnosisForms.removeAt(index);
	}

	handleFavSelection(event: any) {
		if (event.option.selected) {
			event.source.deselectAll();
			event.option._setSelected(true);
		}
	}

	selectFavorite(data: IDiagnosis): void {
		const newDiagnosisGroup = this.fb.group<DiagnosisForm>({
			diagnosis_id: new FormControl(null),
			diagnosis_type_id: new FormControl(null, [Validators.required]),
			diagnosis_type_name: new FormControl(null),
			medical_parent_name: new FormControl(data.medical_parent_code_name as string),
			medical_code_id: new FormControl(data.medical_code_id),
			medical_code_name_id: new FormControl(data.medical_code_name_id),
			medical_code_name: new FormControl(data.medical_code_name),
			note: new FormControl(""),
			is_favourite: new FormControl(false),
			is_locked: new FormControl(false),
			updated_by: new FormControl(null),
			updated_at: new FormControl(null)
		});

		this.diagnosisForms.insert(0, newDiagnosisGroup);

		// event.stopPropagation();
	}

	openReDiagnosisDialog() {
		this.matDialog.open(ReDiagnosisComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH_XL,
			data: { patientId: this.patientId, onReDiagnosisClicked: this.addNewDiagnosis.bind(this) }
		});
	}

	getMedicalCodeIds() {
		// @ts-ignore
		return [...new Set(this.diagnosisForms.value.map((diagnosis: DiagnosisForm) => diagnosis.medical_code_id))];
	}
}
