import { Component, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup, FormControl } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { FormService } from "@shared/services/global-services/base/form.service";
import { ChronicDiseaseComponent } from "@shared/components/feature/master-modals/chronic-disease/chronic-disease.component";
import { removeDuplicate } from "@shared/functions/utility.functions";
import { MedicalCodeWrapperService } from "@shared/services/local-services/wrapper/medical-code-wrapper.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { finalize } from "rxjs";
import { cloneDeep } from "lodash";
import { ChronicDiseaseWrapperService } from "@shared/services/local-services/wrapper/chronic-disease-wrapper.service";
import { MedicalCodeChildForm, MedicalCodeChildFormModal } from "@shared/models/forms/medical-code-child.form";
import { MedicalCodeChildPayload } from "@shared/models/payload/medical-code-child.payload";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { SelectComponent } from "@ui/controls/select/select.component";

@Component({
	selector: "app-medical-form-page",
	templateUrl: "./medical-form-page.component.html",
	styleUrls: ["./medical-form-page.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }]
})
export class MedicalFormPageComponent extends BaseComponent implements OnInit {
	@ViewChild("chronicDiseaseDropDown") chronicDiseaseDropDown: SelectComponent;

	public medicalCodeChildFormGroup: FormGroup<MedicalCodeChildForm>;
	public isEditMode: boolean;
	public isLoading: boolean = false;
	public keyWords: Array<keywords> = [];
	public keyWordsTemp: Array<keywords> = [];
	public keyWordSearchControl: FormControl;
	public keyWordAddControl: FormControl;
	public isPopoverOpen: boolean = false;
	public medicalCodeParentId: string = "";
	public medicalCodeChildId: string = "";
	public options: Array<AutoCompleteOption<any>> = [];
	public parentName: string = "";
	public chornicDiseaseFilter: ICommonFiltersV2 = {
		page_no: 1,
		page_size: 15,
		sort_as: "asc",
		sort_on: "englishName",
		is_active: 1
	};
	public medicalCodeLoading: boolean = false;
	public updated_at: string;
	public updated_by: string;
	public selectedID: any;
	constructor(
		private activateRoute: ActivatedRoute,
		private fb: FormBuilder,
		private formService: FormService,
		private router: Router,
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
		private medicalcodeWrapperService: MedicalCodeWrapperService,
		private utilityService: UtilityService,
		private chronicDiseaseWrapperService: ChronicDiseaseWrapperService
	) {
		super();
	}

	ngOnInit(): void {
		this.parentName = this.activateRoute.snapshot.queryParams["name"];
		this.medicalCodeChildFormGroup = this.fb.group<MedicalCodeChildForm>(new MedicalCodeChildForm());
		this.isEditMode = this.activateRoute.snapshot.url[1].path === "edit";
		this.keyWordSearchControl = new FormControl<string>("");
		this.keyWordAddControl = new FormControl<string>("");
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			this.medicalCodeParentId = params.id;
			this.medicalCodeChildId = params.childId;
			this.medicalCodeChildFormGroup.controls.master_code_id.setValue(Number(this.medicalCodeParentId));
			this.initializeForm();
		});
		this.medicalCodeChildFormGroup.controls.chronic_disease_id.valueChanges.pipe(this.pickUntil()).subscribe(value => {
			this.selectedID = value;
		});
	}

	getChronicDataApi = (filters: ICommonFiltersV2) => {
		return this.chronicDiseaseWrapperService.getAutoCompleteChronic(filters);
	};

	public initializeForm() {
		if (this.isEditMode) {
			this.medicalCodeLoading = true;
			const params = { child: true };
			this.medicalcodeWrapperService
				.getMedicalCodeChildById(Number(this.medicalCodeChildId), params)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => {
						this.medicalCodeLoading = false;
					})
				)
				.subscribe({
					next: response => {
						this.updated_at = response.updated_at;
						this.updated_by = response.updated_by_name;
						const mappedData = MedicalCodeChildFormModal.mapFromViewModel(response);
						this.medicalCodeChildFormGroup.patchValue(mappedData);
						this.formService.setInitialFormValue(mappedData);
						this.medicalCodeChildFormGroup.value["keywords"]?.map((keyword: string) => {
							this.setKeywords(keyword);
						});
					},
					error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
				});
		}
	}

	private setKeywords(value: string) {
		const newKeyword: keywords = {
			isChecked: true,
			keywords: value
		};
		this.keyWords.push(newKeyword);
		this.keyWords = removeDuplicate(this.keyWords, "keywords");
	}

	public addkeyword() {
		const value = this.keyWordAddControl.value?.trim();
		if (value) {
			this.setKeywords(value);
			this.keyWordAddControl.reset();
		}
	}

	public removeKeyWord(index: number) {
		this.keyWords.splice(index, 1);
	}

	public addMedicalCodeChild() {
		this.medicalCodeChildFormGroup.markAllAsTouched();
		if (this.medicalCodeChildFormGroup.invalid) {
			return;
		}
		this.isLoading = true;

		const keywordsList = this.keyWords.filter(k => k.isChecked).map(k => k.keywords);

		this.medicalCodeChildFormGroup.patchValue({ keywords: keywordsList });

		const payload: any = MedicalCodeChildPayload.mapFromFormModel(
			this.medicalCodeChildFormGroup.getRawValue() as MedicalCodeChildFormModal
		);

		const params = { child: true };
		this.medicalcodeWrapperService
			.addMedicalCodeChild(payload, params)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const successMessage = this.translocoService.translate(
						"medical_code_child_added_successfully",
						{},
						"corporateManagement"
					);
					this.router.navigateByUrl(
						`/corporate-management/medical-code-list/medical-code/${this.medicalCodeParentId}?name=${this.parentName}`
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
				},
				error: error => {
					this.utilityService.displayErrorSnackbarWithMessage(error.error.data);
				}
			});
	}

	public updateMedicalCodeChild() {
		this.medicalCodeChildFormGroup.markAllAsTouched();
		if (this.medicalCodeChildFormGroup.invalid) {
			return;
		}
		this.isLoading = true;

		const keywordsList = this.keyWords.filter(k => k.isChecked).map(k => k.keywords);

		this.medicalCodeChildFormGroup.patchValue({ keywords: keywordsList });

		const payload: any = MedicalCodeChildPayload.mapFromFormModel(
			this.medicalCodeChildFormGroup.getRawValue() as MedicalCodeChildFormModal
		);
		const params = { child: true };
		this.medicalcodeWrapperService
			.updateMedicalCodeChild(Number(this.medicalCodeChildId), payload, params)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const successMessage = this.translocoService.translate(
						"medical_code_child_updated_successfully",
						{},
						"corporateManagement"
					);
					this.router.navigateByUrl(
						`/corporate-management/medical-code-list/medical-code/${this.medicalCodeParentId}?name=${this.parentName}`
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
				},
				error: error => {
					this.utilityService.displayErrorSnackbarWithMessage(error.error.data);
				}
			});
	}

	public openChronicDiseaseModal() {
		const dialogRef = this.matDialog.open(ChronicDiseaseComponent, {
			autoFocus: false,
			data: {
				viewData: {}
			},
			disableClose: true
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(_res => {
				const data = this.chronicDiseaseWrapperService.dataStateHelper.value ?? {};
				if (data.selectedChronicDisease?.id && data.selectedChronicDisease.is_active == 1) {
					this.medicalCodeChildFormGroup.patchValue({ chronic_disease_id: data.selectedChronicDisease.id });
					this.chronicDiseaseDropDown.defaultSelectionValue = data.selectedChronicDisease.id.toString();
					this.chronicDiseaseDropDown.loadDataFromServerV2();
				} else if (data.actionTypeResponse?.id == this.selectedID) {
					this.medicalCodeChildFormGroup.controls.chronic_disease_id.reset();
					delete this.chronicDiseaseDropDown.pageConfigV2.selected_id;
					this.chronicDiseaseDropDown.loadDataFromServerV2();
					this.chronicDiseaseDropDown.displayedOptions = [];
				} else {
					this.chronicDiseaseDropDown.loadDataFromServerV2();
					const message = this.translocoService.translate(
						"selected_chronic_disease_inactive",
						{},
						"corporateManagement"
					);
					this.utilityService.showSnackBarCloseLabel(message, StatusEnum.error);
				}
			});
	}

	public openPopOver() {
		this.keyWordsTemp = cloneDeep(this.keyWords);
		this.isPopoverOpen = true;
	}

	public closeKeyWordPopOver(type: string) {
		if (type == "save") {
			this.keyWords = cloneDeep(this.keyWordsTemp);
		}
		this.keyWordsTemp = [];

		this.isPopoverOpen = false;
	}

	public updateSelectionValue(value: boolean, index: number) {
		this.keyWordsTemp[index].isChecked = value;
	}

	public clearSelection() {
		this.keyWordsTemp.forEach((k: keywords) => (k.isChecked = false));
	}

	public keywordsFilter(keywords: Array<keywords>) {
		return keywords.filter(keywords => keywords.isChecked === true);
	}
}
export interface keywords {
	isChecked: boolean;
	keywords?: string;
}
