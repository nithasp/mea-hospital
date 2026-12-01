import { finalize, of, switchMap, tap } from "rxjs";
import { isArray } from "lodash";

import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { MatSlideToggleChange } from "@angular/material/slide-toggle";
import { ActivatedRoute, NavigationStart, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { CATALOG_CONFIG } from "@shared/constants/catalog-config";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY, TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { CorpServiceItemForm, CorpServiceItemFormModel } from "@shared/models/forms/corp-service-item.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { CorpServiceItemPayload } from "@shared/models/payload/corp-service-item.payload";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CorpServiceItemWrapperService } from "@shared/services/local-services/wrapper/corp-service-item-wrapper.service";
import { IChipInputs } from "@ui/chips/chips.interfaces";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { CatalogServicesStateService } from "@shared/services/local-services/state/catalog-services-state.service";
import { CatalogPricingStateService } from "@shared/services/local-services/state/catalog-pricing-state.service";
import { CorpRadiologyItemMedicalCodeList } from "@shared/models/interfaces/http/ICorpRadiologyItem";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";

@Component({
	selector: "app-service-item-create",
	templateUrl: "./service-item-create.component.html",
	styleUrls: ["./service-item-create.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpServiceCatalog" }]
})
export class ServiceItemCreateComponent extends BaseComponent implements OnInit {
	@ViewChild("englishUnitDropDown") orderUnitEnglish: SelectComponent;
	@ViewChild("localUnitDropDown") orderUnitLocal: SelectComponent;
	@ViewChild("medicalCodeChildTemp") medicalCodeDropDown: SelectComponent;

	@Input() keyWords: IChipInputs[] = [];
	@Input() actionsName: string = "";
	@Input() ItemUnit: AutoCompleteOption<any>[];

	public serviceItemId: number;
	public isLoading: boolean = false;
	public requiredFormArray = [{ id: "", excludeItems: [0] }];
	public timeUnit: AutoCompleteOption<any>[] = [];
	public isSaved: boolean;
	public icon: string;
	public title: string;
	public description: string;
	public saveButtonIcon: string;
	public nextRoute: string;

	public subCategoryLoading: boolean = false;
	public selectedRequiredForm: any[] = [];
	public subCategoryOptionsMessage = this.translocoService.translate(
		"please_select_category",
		{},
		"corpServiceCatalog"
	);
  public isSaving=false;

	public serviceTypeRadio: IRadio[] = [
		{
			value: "service",
			label$: this.translocoService.selectTranslate("mark_as_service", {}, "corpServiceCatalog"),
			checked: true
		},
		{
			value: "procedure",
			label$: this.translocoService.selectTranslate("mark_as_procedure", {}, "corpServiceCatalog"),
			checked: true
		},
		{
			value: "dental",
			label$: this.translocoService.selectTranslate("mark_as_dental", {}, "corpServiceCatalog")
		},
		{
			value: "billing",
			label$: this.translocoService.selectTranslate("mark_as_billing", {}, "corpServiceCatalog")
		}
	];

	constructor(
		private activateRoute: ActivatedRoute,
		private fb: FormBuilder,
		private formService: FormService,
		private router: Router,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private breadcrumbV2: BreadcrumbV2Helper,
		private sharedWrapperService: SharedWrapperService,
		private serviceItemWrapperService: CorpServiceItemWrapperService,
		private catalogPricingStateService: CatalogPricingStateService,
		private catalogServicesStateService: CatalogServicesStateService,
		private _confirmationGuard: ConfirmationGuard
	) {
		super();

		this._confirmationGuard.component = this;

		this.router.events.pipe(this.pickUntil()).subscribe(res => {
			if (res instanceof NavigationStart) this.nextRoute = res.url;
		});
	}

	subCategory: AutoCompleteOption<any>[];
	disableNotificationOrder: any = true;
	disableRequiredForm: boolean = true;
	disableHistory: boolean;
	public updatedAt?: string;
	public updatedByName?: string;
	public masterCodeId: string | null = null;
	public diagnosisFromData: any[] = [];

	public medicalCodeParentId: string = "";
	public medicalCodeChildId: string = "";
	public parentName: any;
	public descMaxChar = TEXT_AREA_MAX_CHARS;
	public selectedMedicalParentIds: any[] = [];
	public serviceCatalogFormGroup: FormGroup<CorpServiceItemForm>;

	public unitFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "unit_english",
		module: CATALOG_CONFIG.SERVICES.key,
		type: "order",
		is_active: 1
	};

	public localFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "unit_local",
		module: CATALOG_CONFIG.SERVICES.key,
		type: "order",
		is_active: 1
	};

	public categoryFilter: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "category_name",
		module: CATALOG_CONFIG.SERVICES.key,
		is_active: 1
	};

	public accountCodeFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "account_code",
		is_active: 1
	};

	public requiredFormFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "form_name",
		is_active: 1
	};

	public medicalCodeParent: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "code_id"
	};

	public medicalCodeChild: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		child: true,
		master_code_id: this.masterCodeId,
		search_in: "code_id"
	};

	public tmtFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "tmt_name",
		is_active: 1
	};

	get isEdit() {
		return this.serviceItemId;
	}

	public medicalCodeArray = [
		{
			medicalCodeParentId: null,
			medicalCodeChildId: [],
			excludeItems: [0],
			medicalCodeChild: { ...this.medicalCodeChild }
		}
	];
  
	ngOnInit(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			this.serviceItemId = params.id;
		});

		this.getEnumData();

		this.initializeForm();
		this.setupRadioButtons();
		// this.fromValueUpdating();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setBreadcrumbV2();
		}, TABLE_LOAD_DELAY);

		if (this.catalogPricingStateService.currentItemFormDataValue) {
			if (
				isArray(this.catalogPricingStateService.currentMedicalCodeList) &&
				this.catalogPricingStateService.currentMedicalCodeList.length != 0
			) {
				this.setDiagnosisCode(this.constructMedicalCodeObject(this.catalogPricingStateService.currentMedicalCodeList));
			}

			if (this.catalogPricingStateService.currentItemFormDataValue.value.required_form_status) {
				this.disableRequiredForm = false;
				this.selectedRequiredForm = this.catalogPricingStateService.currentItemFormDataValue.value.required_form;
				this.setRequiredFrom(
					this.constructRequiredFormObject(this.catalogPricingStateService.currentItemFormDataValue.value.required_form)
				);
			}

			if (this.catalogPricingStateService.currentItemFormDataValue.value.procedure_category) {
				this.getSubCategory(this.catalogPricingStateService.currentItemFormDataValue.value.procedure_category);
			}
		}
	}

	public get customCondition$() {
		return this.serviceItemId
			? undefined
			: of(true).pipe(
					switchMap(() =>
						this.nextRoute ===
						`/${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.serviceCatalog}/service-item/pricing`
							? of(this.serviceCatalogFormGroup.valid)
							: of(true)
					),
					tap(() => {
						if (this.serviceCatalogFormGroup.invalid) {
							this.serviceCatalogFormGroup.markAllAsTouched();
							this.utilityService.scrollToError();
						}
					})
			  );
	}

	public searchKeyWordBlur() {
		const formValue = this.serviceCatalogFormGroup.getRawValue();
		this.catalogServicesStateService.setServicesFormValue(formValue as CorpServiceItemFormModel);
	}

	public hasChanges(): boolean {
		return this.nextRoute ? !this.serviceCatalogFormGroup.dirty : false;
	}

	public saveChanges() {
		return this.onSubmitServiceItem(true);
	}

	private initializeForm() {
		this.keyWords = [];
		this.serviceCatalogFormGroup = this.fb.group<CorpServiceItemForm>(new CorpServiceItemForm());
		if (this.catalogPricingStateService.currentItemFormDataValue) {
			this.serviceCatalogFormGroup.patchValue(this.catalogPricingStateService.currentItemFormDataValue.value);
			this.catalogPricingStateService.setItemFormData(this.serviceCatalogFormGroup);
			this.disableHistory = !this.serviceCatalogFormGroup.value.check_history;
		} else if (this.serviceItemId) {
			this.serviceItemWrapperService.getServiceItemById(this.serviceItemId).pipe(this.pickFirstOrUntil()).subscribe({
				next: response => {
					const mappedData = CorpServiceItemFormModel.mapFromViewModel(response);
					response.search_keyword?.map((keywords: string) => {
						this.keyWords.push({
							id: keywords,
							value: keywords
						});
					});

					if (mappedData.procedure_category) {
						this.getSubCategory(mappedData.procedure_category);
					}

					// this.disableNotificationOrder = mappedData?.order_confirm_text_status == "N";

					this.disableHistory = !response.check_history;
					this.disableRequiredForm = !response.required_form_status;
					this.serviceCatalogFormGroup.patchValue(mappedData);
					this.formService.setInitialFormValue(mappedData);
					if (this.isEdit) {
						if (mappedData.order_confirm_text_status) {
							this.disableNotificationOrder = false;
						} else {
							this.disableNotificationOrder = true;
						}
					}

					if (isArray(response.required_form) && response.required_form.length > 0) {
						this.selectedRequiredForm = [...response.required_form];
						if (response.required_forms_obj) this.setRequiredFrom(response.required_forms_obj);
					}

					if (isArray(response.diagnosis_obj)) {
						this.setDiagnosisCode(response.diagnosis_obj);
					}

					this.updatedAt = response.updated_at;
					this.updatedByName = response.updated_by_name;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
		}
	}

	private constructMedicalCodeObject(data: any) {
		let returnData: any = [];
		data.forEach((obj: { medical_code_child_id: any[]; medical_code_parent_id: any }) => {
			obj.medical_code_child_id.forEach((id: any) => {
				const modobj = {
					medical_code_parent_obj: {
						id: obj.medical_code_parent_id
					},
					medical_code_child_obj: {
						id: id
					}
				};

				returnData.push(modobj);
			});
		});
		return returnData;
	}

	private constructRequiredFormObject(data: any) {
		let returnData: any = [];
		data.forEach((id: any) => {
			const obj = {
				id: id
			};

			returnData.push({ ...obj });
		});
		return returnData;
	}

	public setMedicalCodeList() {
		let medical_code_list: CorpRadiologyItemMedicalCodeList[] = [];
		this.diagnosisFromData.forEach((medicalCodeData: any) => {
			if (medicalCodeData.medicalCodeParentId && medicalCodeData.medicalCodeChildId?.length > 0) {
				const medicalCodeList = {
					medical_code_parent_id: medicalCodeData.medicalCodeParentId,
					medical_code_child_id: medicalCodeData.medicalCodeChildId ?? []
				};
				medical_code_list.push(medicalCodeList);
			}
		});

		return medical_code_list;
	}

	public onSubmitServiceItem(isReturn: boolean = false) {
		this.serviceCatalogFormGroup.markAllAsTouched()
		if (this.serviceCatalogFormGroup.invalid) return;
		this.isLoading = true;
		const payload = CorpServiceItemPayload.mapFromFormModel(
			this.serviceCatalogFormGroup.getRawValue() as CorpServiceItemFormModel
		);

		payload.medical_code_list = this.setMedicalCodeList();
		if (isReturn) {
			return this.updateServiceItem(payload);
		}
		if (!this.serviceItemId) {
			this.addServiceItem(payload);
		} else {
			this.updateServiceItem(payload);
		}
	}

	// private addServiceItem(payload: CorpServiceItemPayload) {
	// 	this.serviceItemWrapperService.addServiceItem(payload).subscribe({
	// 		next: res => {
	// 			const successMessage = this.translocoService.translate(
	// 				"service_item_create_successfully",
	// 				{},
	// 				"corpServiceCatalog"
	// 			);
	// 			this.router.navigateByUrl(`/corporate-management/service-catalog/service-item`);
	// 			this.utilityService.showSnackBarCloseLabel(successMessage);
	// 		},
	// 		error: err => {
	// 			this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
	// 		}
	// 	});
	// }

	addServiceItem(payload: CorpServiceItemPayload) {
		this.router.navigate([`/corporate-management/service-catalog/service-item/pricing`]);

		// if (this.catalogPricingStateService.basePricingFormDataValue?.valid) {
		// 	this.serviceItemWrapperService
		// 		.createItem(this.serviceCatalogFormGroup, this.catalogPricingStateService.basePricingFormDataValue)
		// 		.pipe(
		// 			this.pickFirstOrUntil(),
		// 			tap({
		// 				next: res => {
		// 					const successMessage = this.translocoService.translate(
		// 						"service_item_create_successfully",
		// 						{},
		// 						"corpServiceCatalog"
		// 					);

		// 					this.router.navigate(["../../"], {
		// 						relativeTo: this.activateRoute
		// 					});

		// 					this.utilityService.showSnackBarCloseLabel(successMessage);
		// 				},
		// 				error: err => {
		// 					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
		// 				}
		// 			})
		// 		)
		// 		.subscribe();
		// } else {
		// 	this.router.navigate([`/corporate-management/service-catalog/service-item/pricing`]);
		// }
	}

	private updateServiceItem(payload: CorpServiceItemPayload) {
		this.serviceItemWrapperService.updateServiceItem(this.serviceItemId, payload).pipe(this.pickFirstOrUntil()).subscribe({
			next: res => {
        this.isSaved=true;
				const successMessage = this.translocoService.translate(
					"service_item_updated_successfully",
					{},
					"corpServiceCatalog"
				);
				this.router.navigateByUrl(`/corporate-management/service-catalog/service-item`);
				this.utilityService.showSnackBarCloseLabel(successMessage);
			},
			error: err => {
				this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
			}
		});
	}

	private getEnumData() {
		let filters: any = {
			enum_type: EnumTypesApiEnum.TIME_UNIT
		};

		this.sharedWrapperService
			.getEnumType(filters)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.timeUnit = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private setRequiredFrom(data: any) {
		this.requiredFormArray = [...data];
		this.requiredFormArray.forEach((data: any) => {
			data.excludeItems = this.excludeItems(data.id, this.selectedRequiredForm);
		});
	}

	public unitApi = (filter: ICommonFiltersV2 | any) => {
		filter.module = CATALOG_CONFIG.SERVICES.key;
		filter.type = "order";
		return this.sharedWrapperService.getAutoCompleteEnglishUnit(filter);
	};

	public localUnitApi = (filter: ICommonFiltersV2 | any) => {
		filter.module = CATALOG_CONFIG.SERVICES.key;
		filter.type = "order";
		return this.sharedWrapperService.getAutoCompleteLocalUnit(filter);
	};

	public categoryListAPI = (filters: ICommonFiltersV2) => {
    filters.module =this.categoryFilter.module;
    filters.is_active =this.categoryFilter.is_active;

		return this.sharedWrapperService.getCategoriesAutoCompleteOptions(filters);
	};

	public accountCodeFilterApi = (filter: ICommonFiltersV2 | any) => {
		return this.sharedWrapperService.getAuoCompleteAccountCode(filter);
	};

	public requiredFormApi = (filters: ICommonFiltersV2 | any) => {
		return this.sharedWrapperService.getAutoCompleteRequiredForm(filters);
	};

	public tmtFilterApi = (filters: ICommonFiltersV2 | any) => {
		return this.sharedWrapperService.getAutoCompleteTmt(filters);
	};

	public categorySelectionChange(data: any) {
		if (data?.id) {
			this.serviceCatalogFormGroup.controls.sub_category.reset();
			this.getSubCategory(data.id);
		} else {
			this.subCategory = [];
			this.subCategoryOptionsMessage = this.translocoService.translate(
				"please_select_category",
				{},
				"corpServiceCatalog"
			);
		}
	}

	private getSubCategory(id: number) {
		this.sharedWrapperService
      .getSubcategoriesAutoCompleteOptions({ parent_id: id })
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.subCategoryLoading = false))
			)
			.subscribe({
				next: (response:any) => {
          this.subCategory = (response as any).content as AutoCompleteOption<any>[];
					this.subCategoryOptionsMessage = "";
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public unitChanges(data: any) {
		if (data) {
			this.orderUnitLocal.defaultSelectionValue = data.id;
			this.orderUnitLocal.loadDataFromServerV2();
			this.serviceCatalogFormGroup.controls.unit_local.patchValue(data.id);
		} else {
			this.serviceCatalogFormGroup.controls.unit_local.reset();
		}
	}

	public unitLocalChanges(data: any) {
		if (data) {
			this.orderUnitEnglish.defaultSelectionValue = data.id;
			this.orderUnitEnglish.loadDataFromServerV2();
			this.serviceCatalogFormGroup.controls.unit_english.patchValue(data.id);
		} else {
			this.serviceCatalogFormGroup.controls.unit_english.reset();
		}
	}

	addSearchKeyword(value: string) {
		this.keyWords.push({ value: value, id: this.keyWords.length });
		this.patchKeywords();
	}

	editSearchKeyWord(chip: { chip: IChipInputs; value: string }) {
		const index = this.keyWords.indexOf(chip.chip);
		if (index >= 0) {
			this.keyWords[index].value = chip.value;
		}
		this.patchKeywords();
	}

	removeSearchKeywords(chips: IChipInputs) {
		const index = this.keyWords.indexOf(chips);

		if (index >= 0) {
			this.keyWords.splice(index, 1);
		}
		this.patchKeywords();
	}

	patchKeywords() {
		const tempKeyWords: string[] = [];
		this.keyWords.forEach((keyWords: IChipInputs) => {
			tempKeyWords.push(keyWords.value);
		});
		this.serviceCatalogFormGroup.patchValue({
			search_keyword: [...tempKeyWords]
		});
		tempKeyWords.length = 0;
	}

	public showNotificationOrder(data: MatSlideToggleChange) {
		if (data.checked) {
			this.serviceCatalogFormGroup.controls["order_confirm_text"].enable();
		} else {
			if (!this.isEdit) this.serviceCatalogFormGroup.controls["order_confirm_text"].reset();
			// this.serviceCatalogFormGroup.controls["order_confirm_text"].clearValidators();
		}
		this.disableNotificationOrder = !data.checked;
		this.serviceCatalogFormGroup.updateValueAndValidity();
	}

	toggleCheckHistory(data: MatSlideToggleChange) {
		if (data.checked) {
			this.serviceCatalogFormGroup.controls["check_history_day"].setValidators([
				Validators.required,
				Validators.pattern(/^[0-9]+$/)
			]);
		} else {
			if (!this.isEdit) {
				this.serviceCatalogFormGroup.controls["check_history_day"].reset();
			}
			this.serviceCatalogFormGroup.controls["check_history_day"].clearValidators();
		}
		this.disableHistory = !data.checked;
		this.serviceCatalogFormGroup.updateValueAndValidity();
	}

	toggleRequiredForm(data: MatSlideToggleChange) {
		if (data.checked) {
			this.serviceCatalogFormGroup.controls["required_form_status"].enable();
		} else {
			if (!this.isEdit) {
				this.serviceCatalogFormGroup.controls["required_form_status"].reset();
			}
			this.serviceCatalogFormGroup.controls["required_form_status"].clearValidators();
		}
		this.disableRequiredForm = !data.checked;
		this.serviceCatalogFormGroup.updateValueAndValidity();
	}

	parentSelectedChanges(data: any, index: number) {
		this.masterCodeId = data.value;
		this.medicalCodeArray[index].medicalCodeChild.master_code_id = data.id;
		this.medicalCodeArray[index].medicalCodeParentId = data.id;
	}

	public addMedicalCode() {
		const Lastindex = this.medicalCodeArray.length - 1;
		if (!!this.medicalCodeArray[Lastindex]?.medicalCodeParentId) {
			this.medicalCodeArray.forEach((requiredForm: any) => {
				this.selectedMedicalParentIds.push(requiredForm?.medicalCodeParentId);
				requiredForm.excludeItems = this.excludeItems(
					Number(requiredForm.medicalCodeParentId),
					this.selectedMedicalParentIds
				);
			});
			this.medicalCodeArray.push({
				medicalCodeParentId: null,
				medicalCodeChildId: [],
				excludeItems: this.excludeItems(null, this.selectedMedicalParentIds),
				medicalCodeChild: { ...this.medicalCodeChild }
			});
		} else {
			this.medicalCodeArray.push({
				medicalCodeParentId: null,
				medicalCodeChildId: [],
				excludeItems: [0],
				medicalCodeChild: { ...this.medicalCodeChild }
			});
		}
	}

	public medicalCodeChanges(data: any, index: number) {
		if (data.actionType === "parent") {
			this.selectedMedicalParentIds.push(data.data.selectedParentId);
			this.selectedMedicalParentIds = [...new Set(this.selectedMedicalParentIds)];
			this.selectedMedicalParentIds = this.selectedMedicalParentIds.filter(id => {
				return !!id;
			});
		}
		this.diagnosisFromData[index] = data.data;
	}

	public removeMedicalCode(index: number) {
		this.medicalCodeArray.splice(index, 1);
		this.selectedMedicalParentIds.splice(index, 1);
		this.diagnosisFromData.splice(index, 1);
	}

	public addRequiredForm() {
		this.requiredFormArray.push({ id: "", excludeItems: this.excludeItems(null, this.selectedRequiredForm) });
	}

	public removeRequiredFrom(index: number) {
		if (this.requiredFormArray.length > 1) this.requiredFormArray?.splice(index, 1);
	}

	public patchRequiredFrom(selectedData: any, index: number) {
		this.requiredFormArray[index].id = selectedData.id;
		this.selectedRequiredForm = [];
		this.requiredFormArray.forEach(requiredForm => {
			this.selectedRequiredForm.push(requiredForm.id);
			requiredForm.excludeItems = this.excludeItems(Number(requiredForm.id), this.selectedRequiredForm);
		});

		this.serviceCatalogFormGroup.controls.required_form.reset();
		this.serviceCatalogFormGroup.controls.required_form.patchValue([...this.selectedRequiredForm]);
	}

	public excludeItems(selectedId: number | null = null, selectedArray: any[]) {
		let selectedIds = [...selectedArray];
		selectedIds = [...new Set(selectedIds)];
		selectedIds = selectedIds.filter(id => {
			if (selectedId) {
				return id !== selectedId;
			} else {
				return id;
			}
		});
		return selectedIds;
	}

	private setDiagnosisCode(data: any) {
		const parentIds: any[] = [];
		const medicalCodeList: any[] = [];

		data.map((medicalCode: any) => {
			this.selectedMedicalParentIds.push(medicalCode.medical_code_parent_obj.id);
		});

		data.map((medicalCode: any) => {
			if (!parentIds.includes(medicalCode.medical_code_parent_obj.id)) {
				parentIds.push(medicalCode.medical_code_parent_obj.id);
				medicalCodeList.push({
					medicalCodeParentId: medicalCode.medical_code_parent_obj.id,
					medicalCodeChildId: [],
					selectedParentId: medicalCode.medical_code_parent_obj.id,
					excludeItems: this.excludeItems(medicalCode.medical_code_parent_obj.id, this.selectedMedicalParentIds),
					medicalCodeChild: {
						page_no: 1,
						page_size: DEFAULT_PAGE_SIZE,
						child: true,
						master_code_id: medicalCode.medical_code_parent_obj.id,
						search_in: "code_id",
						is_active: 1
					}
				});
			}
			let index = parentIds.indexOf(medicalCode.medical_code_parent_obj.id);
			if (index >= 0) {
				medicalCodeList[index].medicalCodeChildId.push(medicalCode.medical_code_child_obj.id);
			}
		});

		this.medicalCodeArray = [...medicalCodeList];
		this.diagnosisFromData = [...medicalCodeList];
	}

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("service_item", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("corporate_management", {}, "breadcrumb"),
					url: "/corporate-management/service_catalog"
				},
				{
					label: this.translocoService.selectTranslate("service_catalog", {}, "breadcrumb"),
					url: "/corporate-management/service_catalog"
				},
				{
					label: this.translocoService.selectTranslate("service_item", {}, "breadcrumb"),
					url: "/corporate-management/service_catalog/service-item"
				}
			]
		});
	}

	public serviceTypeSelectionChanged(value: any) {
		if (value == "procedure") {
			this.serviceCatalogFormGroup.controls.is_procedure.setValue(1);
			this.serviceCatalogFormGroup.controls.is_dental.setValue(0);
			this.serviceCatalogFormGroup.controls.is_billing.setValue(0);
		} else if (value == "dental") {
			this.serviceCatalogFormGroup.controls.is_dental.setValue(1);
			this.serviceCatalogFormGroup.controls.is_procedure.setValue(0);
			this.serviceCatalogFormGroup.controls.is_billing.setValue(0);
		} else {
			this.serviceCatalogFormGroup.controls.is_billing.setValue(1);
			this.serviceCatalogFormGroup.controls.is_dental.setValue(0);
			this.serviceCatalogFormGroup.controls.is_procedure.setValue(0);
		}
		this.setupRadioButtons();
	}

	private setupRadioButtons() {
		this.serviceTypeRadio.forEach(radio => {
			switch (radio.value) {
				case "service":
					radio.checked = this.serviceCatalogFormGroup.value.is_service === 1;
					break;
				case "procedure":
					radio.checked = this.serviceCatalogFormGroup.value.is_procedure === 1;
					break;
				case "dental":
					radio.checked = this.serviceCatalogFormGroup.value.is_dental === 1;
					break;
				case "billing":
					radio.checked = this.serviceCatalogFormGroup.value.is_billing === 1;
					break;
			}
		});
	}

	override ngOnDestroy(): void {
		super.ngOnDestroy();
		this.catalogPricingStateService.setMedicalCodeList(this.setMedicalCodeList());
		this.catalogPricingStateService.setItemFormData(this.serviceCatalogFormGroup);
	}
}
