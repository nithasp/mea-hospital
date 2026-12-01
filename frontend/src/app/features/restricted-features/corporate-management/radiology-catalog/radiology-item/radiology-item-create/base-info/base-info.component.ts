import { finalize } from "rxjs";

import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { MatSlideToggleChange } from "@angular/material/slide-toggle";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CATALOG_CONFIG } from "@shared/constants/catalog-config";
import { TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";
import { RadiologyItemForm, RadiologyItemFormModel } from "@shared/models/forms/corp-radiology-item.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { RadiologyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-radiology-catlog-wrapper.service";
import { IChipInputs } from "@ui/chips/chips.interfaces";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { CatalogRadiologyStateService } from "@shared/services/local-services/state/catalog-radiology-state.service";

@Component({
	selector: "app-base-info",
	templateUrl: "./base-info.component.html",
	styleUrls: ["./base-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpRadiologyCatalog" }]
})
export class BaseInfoComponent extends BaseComponent implements OnInit {
	@Input() baseInfoFormControl: FormGroup<RadiologyItemForm>;
	@Input() keyWords: IChipInputs[] = [];
	@ViewChild("localUnitDropDown") orderUnitLocal: SelectComponent;
	@ViewChild("englishUnitDropDown") orderUnitEnglish: SelectComponent;

	public disableNotificationOrder: any = true;
	public isLoading: boolean = false;

	public subCategory: AutoCompleteOption<any>[] = [];
	public notFoundText: string = "";

	public categoryFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "category_name",
		module: CATALOG_CONFIG.RADIOLOGY.key,
		is_active: 1
	};

	public subCategoryFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		is_active: 1,
		parent_id: ""
	};

	public modalityTypeFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "modality_name",
		is_active: 1
	};

	public unitEnglishFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "unit_english",
		module: CATALOG_CONFIG.RADIOLOGY.key,
		type: "order",
		is_active: 1
	};

	public unitLocalFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "unit_local",
		module: CATALOG_CONFIG.RADIOLOGY.key,
		type: "order",
		is_active: 1
	};

	public isEdit: boolean = false;
	public radiologyItemId: number;
	public descMaxChar = TEXT_AREA_MAX_CHARS;
	public subCategoryOptionsMessage = this.translocoService.translate(
		"please_select_category",
		{},
		"corpRadiologyCatalog"
	);

	constructor(
		private radiologyCatalogService: RadiologyCatalogWrapperService,
		private utilityService: UtilityService,
		private router: Router,
		private activateRoute: ActivatedRoute,
		private translocoService: TranslocoService,
    private catalogRadiologyStateService:CatalogRadiologyStateService
	) {
		super();
	}

	public orderEnglishUnitApi = (filter: ICommonFiltersV2 | any) => {
		filter.module = CATALOG_CONFIG.RADIOLOGY.key;
		filter.type = "order";
		return this.radiologyCatalogService.getAutoCompleteEnglishUnit(filter);
	};

	public orderLocalUnitApi = (filter: ICommonFiltersV2 | any) => {
		filter.module = CATALOG_CONFIG.RADIOLOGY.key;
		filter.type = "order";
		return this.radiologyCatalogService.getAutoCompleteLocalUnit(filter);
	};

	labCategoryApi = (filters: ICommonFiltersV2 | any) => {
		return this.radiologyCatalogService.getAuoCompleteCategory(this.categoryFilter);
	};

	modalityTypeApi = (filters: ICommonFiltersV2 | any) => {
		return this.radiologyCatalogService.getAutoCompleteModalityType(filters);
	};
	get isRadiologyEdit() {
		return this.radiologyItemId;
	}

	ngOnInit(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			this.radiologyItemId = params.id;
			if (!!this.radiologyItemId) {
				this.disableNotificationOrder = false;
			}
		});
		if (this.baseInfoFormControl.controls.category.value) {
			this.getSubCategory(this.baseInfoFormControl.controls.category.value);
		}
		this.disableNotificationOrder =
			this.baseInfoFormControl.controls.order_confirm_text_status.value === false ||
			this.baseInfoFormControl.controls.order_confirm_text_status.value === null
				? true
				: false;
		this.baseInfoFormControl.controls.order_confirm_text_status.valueChanges.pipe(this.pickUntil()).subscribe(value => {
			if (value == true) {
				this.disableNotificationOrder = false;
			} else {
				this.disableNotificationOrder = true;
			}
		});
		this.baseInfoFormControl.controls.category.valueChanges.pipe(this.pickUntil()).subscribe(value => {
			if (value) {
				this.baseInfoFormControl.controls.sub_category.reset();
				this.getSubCategory(value);
			} else {
				this.subCategory = [];
				this.subCategoryOptionsMessage = this.translocoService.translate(
					"please_select_category",
					{},
					"corpRadiologyCatalog"
				);
			}
		});
	}

  public searchKeyWordBlur(){
    const formValue = this.baseInfoFormControl.getRawValue()
      this.catalogRadiologyStateService.setRadiologyItemFormValue(formValue as RadiologyItemFormModel)
  }

	public showNotificationOrder(data: MatSlideToggleChange) {
		if (data.checked) {
			this.baseInfoFormControl.controls["order_confirm_text"].enable();
		} else {
			if (!this.isRadiologyEdit) this.baseInfoFormControl.controls["order_confirm_text"].reset();
			// this.baseInfoFormControl.controls["order_confirm_text"].clearValidators();
		}
		this.disableNotificationOrder = !data.checked;
		this.baseInfoFormControl.updateValueAndValidity();
	}

	private getSubCategory(id: number) {
		this.subCategoryFilter.parent_id = id;
		this.radiologyCatalogService
			.getAuoCompleteSubCategory(this.subCategoryFilter)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.subCategory = response;
					this.subCategoryOptionsMessage = "";
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public unitEnglishChanges(data: any) {
		if (data) {
			this.orderUnitLocal.defaultSelectionValue = data.id;
			this.orderUnitLocal.loadDataFromServerV2();
			this.baseInfoFormControl.controls.unit_local.patchValue(data.id);
		} else {
			this.baseInfoFormControl.controls.unit_local.reset();
		}
	}

	public unitLocalChanges(data: any) {
		if (data) {
			this.orderUnitEnglish.defaultSelectionValue = data.id;
			this.orderUnitEnglish.loadDataFromServerV2();
			this.baseInfoFormControl.controls.unit_english.patchValue(data.id);
		} else {
			this.baseInfoFormControl.controls.unit_english.reset();
		}
	}
}
