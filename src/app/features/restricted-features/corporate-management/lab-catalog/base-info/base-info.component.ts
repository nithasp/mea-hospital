import { finalize } from "rxjs";

import { CommonModule } from "@angular/common";
import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormGroup, ReactiveFormsModule } from "@angular/forms";
import { MatSlideToggleChange } from "@angular/material/slide-toggle";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CATALOG_CONFIG } from "@shared/constants/catalog-config";
import { TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";
import { LabGroupFrom } from "@shared/models/forms/corp-lab-group.form";
import { LabItemForm } from "@shared/models/forms/corp-lab-item.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CropLabCatalogWrapperService } from "@shared/services/local-services/wrapper/crop-lab-catlog-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { IChipInputs } from "@ui/chips/chips.interfaces";
import { InputChipsComponent } from "@ui/chips/input-chips/input-chips.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	standalone: true,
	selector: "app-base-info",
	templateUrl: "./base-info.component.html",
	styleUrls: ["./base-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }],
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
export class BaseInfoComponent extends BaseComponent implements OnInit {
	@Input() baseInfoFormControl: FormGroup<LabItemForm> | FormGroup<LabGroupFrom>;
	@Input() actionsName: string = "";
	@Input() waitingTimeUnit: AutoCompleteOption<any>[] = [];
	@Input() keyWords: IChipInputs[] = [];

	@ViewChild("localUnitDropDown") orderUnitLocal: SelectComponent;
	@ViewChild("englishUnitDropDown") orderUnitEnglish: SelectComponent;

	public isEdit: boolean = false;
	public descMaxChar = TEXT_AREA_MAX_CHARS;
	public disableNotificationOrder: boolean = true;
	public isLoading: boolean = false;
	public labItemId: number;
	public subCategory: AutoCompleteOption<any>[] = [];
	public subCategoryOptionsMessage = this.translocoService.translate(
		"please_select_category",
		{},
		"corporateManagement"
	);

	public labSpecimenFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "specimen_detail",
		is_active: 1
	};

	public labClassFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "lab_class_name",
		is_active: 1
	};

	public categoryFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "category_name",
		module: CATALOG_CONFIG.LAB.key,
		is_active: 1
	};

	public subCategoryFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		is_active: 1,
		parent_id: ""
	};

	public unitEnglishFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "unit_english",
		module: CATALOG_CONFIG.LAB.key,
		type: "order",
		is_active: 1
	};

	public unitLocalFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "unit_local",
		module: CATALOG_CONFIG.LAB.key,
		type: "order",
		is_active: 1
	};

	constructor(
		private labCatalogService: CropLabCatalogWrapperService,
		private router: Router,
		private activateRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private utilityService: UtilityService
	) {
		super();
	}

	public labSpecimenAPi = (filters: ICommonFiltersV2 | any) => {
		return this.labCatalogService.getAutoCompleteLabSpecimen(filters);
	};

	public labClassApi = (filters: ICommonFiltersV2 | any) => {
		return this.labCatalogService.getAutoCompleteLabClass(filters);
	};

	public labCategoryApi = (filters: ICommonFiltersV2 | any) => {
		return this.labCatalogService.getAuoCompleteCategory(this.categoryFilter);
	};

	public orderEnglishUnitApi = (filter: ICommonFiltersV2 | any) => {
		filter.module = CATALOG_CONFIG.LAB.key;
		filter.type = "order";
		return this.labCatalogService.getAutoCompleteEnglishUnit(filter);
	};

	public orderLocalUnitApi = (filter: ICommonFiltersV2 | any) => {
		filter.module = CATALOG_CONFIG.LAB.key;
		filter.type = "order";
		return this.labCatalogService.getAutoCompleteLocalUnit(filter);
	};

	get isLabEdit() {
		return this.labItemId;
	}

	ngOnInit(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			this.labItemId = params.id;
			if (!!this.labItemId) {
				this.disableNotificationOrder = false;
			}
		});
		this.activateRoute.queryParams.pipe(this.pickUntil()).subscribe(params => {
			this.isEdit = params['edit'] === 'true';
		});
		if (this.baseInfoFormControl.controls.lab_category.value) {
			this.getSubCategory(this.baseInfoFormControl.controls.lab_category.value);
		}
		let order = this.baseInfoFormControl.controls.order_confirm_text_status;
		if (order.value == true) {
			this.disableNotificationOrder = false;
		} else {
			this.disableNotificationOrder = true;
		}
		this.baseInfoFormControl.controls.lab_category.valueChanges.pipe(this.pickUntil()).subscribe(value => {
			if (value) {
				this.baseInfoFormControl.controls.lab_sub_category.reset();
				this.getSubCategory(value);
			} else {
				this.subCategory = [];
				this.translocoService.translate("please_select_category", {}, "corporateManagement");
			}
		});
	}

	public showNotificationOrder(data: MatSlideToggleChange) {
		if (data.checked) {
			this.baseInfoFormControl.controls["order_confirm_text"].enable();
		} else {
			if (!this.isLabEdit) this.baseInfoFormControl.controls["order_confirm_text"].reset();
			//this.baseInfoFormControl.controls["order_confirm_text"].clearValidators();
		}
		this.disableNotificationOrder = !data.checked;
		this.baseInfoFormControl.updateValueAndValidity();
	}

	private getSubCategory(id: number) {
		this.subCategoryFilter.parent_id = id;
		this.labCatalogService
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
