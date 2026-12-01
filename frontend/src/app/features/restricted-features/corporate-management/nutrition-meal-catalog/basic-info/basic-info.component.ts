import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { CardComponent } from "@ui/cards/card/card.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { BaseComponent } from "@shared/components/base/base.component";
import { IChipInputs } from "@ui/chips/chips.interfaces";
import { InputChipsComponent } from "@ui/chips/input-chips/input-chips.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { IconComponent } from "@ui/icon/icon.component";
import { CorpNutritionItemForm } from "@shared/models/forms/corp-nutrition-item.form";
import { FormGroup, ReactiveFormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { CATALOG_CONFIG } from "@shared/constants/catalog-config";
import { NutritionItemWrapperService } from "@shared/services/local-services/wrapper/corp-nutrition-item-wrapper.service";
import { CorpPharmacyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-catalog-wrapper.servic";
import { finalize } from "rxjs";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MatSlideToggleChange } from "@angular/material/slide-toggle";
import { ActivatedRoute } from "@angular/router";
import { TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";

@Component({
	standalone: true,
	selector: "app-basic-info",
	templateUrl: "./basic-info.component.html",
	styleUrls: ["./basic-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpCatalogMaster" }],
	imports: [
		CommonModule,
		TranslocoModule,
		ReactiveFormsModule,
		CardComponent,
		BlockInfoComponent,
		InputChipsComponent,
		InputTextComponent,
		SelectComponent,
		CardInnerComponent,
		InputSlideToggleComponent,
		InputTextareaComponent,
		InputCheckboxComponent,
		IconComponent
	]
})
export class BasicInfoComponent extends BaseComponent implements OnInit {
	@Input() basicInfoFormControl: FormGroup<CorpNutritionItemForm>;
	@Input() actionsName: string = "";
	@Input() keyWords: IChipInputs[] = [];

	@ViewChild("localUnitDropDown") orderUnitLocal: SelectComponent;
	@ViewChild("englishUnitDropDown") orderUnitEnglish: SelectComponent;

	public subCategoryLoading: boolean = false;
	public subCategory: AutoCompleteOption<any>[] = [];
	public subCategoryOptionsMessage = this.translocoService.translate(
		"please_select_category",
		{},
		"corpCatalogMaster"
	);
	public nutritionItemId: number;
	public disableNotificationOrder: boolean = true;
  public textAreaMaxLength: number = TEXT_AREA_MAX_CHARS;
  public subCategoryFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		is_active: 1,
		parent_id: ""
	};

	constructor(
		private NutritionItemService: NutritionItemWrapperService,
		private corpPharmacyCatalogService: CorpPharmacyCatalogWrapperService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private activateRoute: ActivatedRoute
	) {
		super();
	}

	get isNutritionEdit() {
		return this.nutritionItemId;
	}

	ngOnInit(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			this.nutritionItemId = params.id;
			if (!!this.nutritionItemId) {
				this.disableNotificationOrder = false;
			}
		});
		if (this.basicInfoFormControl.controls.category_id.value) {
			this.getSubCategory(this.basicInfoFormControl.controls.category_id.value);
		}
		if (this.nutritionItemId) {
			let order = this.basicInfoFormControl?.controls.order_confirm_text_status;
			if (order.value == 1) {
				this.disableNotificationOrder = true;
			} else {
				this.disableNotificationOrder = false;
			}
		}
		this.basicInfoFormControl.controls.category_id.valueChanges.pipe(this.pickUntil()).subscribe(value => {
			if (value) {
				this.basicInfoFormControl.controls.sub_category_id.reset();
				this.getSubCategory(value);
			} else {
				this.subCategory = [];
				this.translocoService.translate("please_select_category", {}, "corpCatalogMaster");
			}
		});
	}

	public unitNutritionCategoryFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "category_name",
		module: "nutrition_meal",
		is_active: 1
	};

	public unitEnglishFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "unit_english",
		module: "nutrition_meal",
		type: "dispensing",
		is_active: 1
	};

	public unitLocalFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "unit_local",
		module: "nutrition_meal",
		type: "dispensing",
		is_active: 1
	};

	public orderEnglishUnitApi = (filter: ICommonFiltersV2 | any) => {
		filter.module = "nutrition_meal";
		filter.type = "dispensing";
		return this.NutritionItemService.getAutoCompleteEnglishUnit(filter);
	};

	public orderLocalUnitApi = (filter: ICommonFiltersV2 | any) => {
		filter.module = "nutrition_meal";
		filter.type = "dispensing";
		return this.NutritionItemService.getAutoCompleteLocalUnit(filter);
	};

	public nutritionCategoryApi = (filters: ICommonFiltersV2 | any) => {
    if(filters.selected_id) delete filters.selected_id;
		return this.NutritionItemService.getCategoryFroAutoComplete(this.unitNutritionCategoryFilter);
	};

	public showNotificationOrder(data: MatSlideToggleChange) {
		if (data.checked) {
			this.basicInfoFormControl.controls["order_confirm_text"].enable();
		} else {
			if (!this.isNutritionEdit) this.basicInfoFormControl.controls["order_confirm_text"].reset();
		}
		this.disableNotificationOrder = !data.checked;
		this.basicInfoFormControl.updateValueAndValidity();
	}

	private getSubCategory(id: number) {
    this.subCategoryFilter.parent_id = id;
		this.NutritionItemService.getAuoCompleteSubCategory(this.subCategoryFilter)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.subCategoryLoading = false))
			)
			.subscribe({
				next: response => {
					this.subCategory = response;
					this.subCategoryOptionsMessage = "";
				},
				error: err => {
          this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
        }
			});
	}

	public nutritionCategoryChanges(data: any) {
		if (data?.id) {
			this.basicInfoFormControl.controls.sub_category_id.reset();
			this.getSubCategory(data.id);
		} else {
			this.subCategory = [];
			this.subCategoryOptionsMessage = this.translocoService.translate(
				"please_select_category",
				{},
				"corpCatalogMaster"
			);
		}
	}

  public unitEnglishChanges(data: any) {
		if (data) {
			this.orderUnitLocal.defaultSelectionValue = data.id;
			this.orderUnitLocal.loadDataFromServerV2();
			this.basicInfoFormControl.controls.unit_local_id.patchValue(data.id);
		} else {
			this.basicInfoFormControl.controls.unit_local_id.reset();
		}
	}

	public unitLocalChanges(data: any) {
		if (data) {
			this.orderUnitEnglish.defaultSelectionValue = data.id;
			this.orderUnitEnglish.loadDataFromServerV2();
			this.basicInfoFormControl.controls.unit_english_id.patchValue(data.id);
		} else {
			this.basicInfoFormControl.controls.unit_english_id.reset();
		}
	}
}
