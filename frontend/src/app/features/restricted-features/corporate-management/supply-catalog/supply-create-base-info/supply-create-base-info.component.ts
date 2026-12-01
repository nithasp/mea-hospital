import { EMPTY, finalize, takeUntil } from "rxjs";

import { CommonModule } from "@angular/common";
import { Component, Input, OnInit } from "@angular/core";
import { FormGroup, ReactiveFormsModule } from "@angular/forms";
import { MatSlideToggleChange } from "@angular/material/slide-toggle";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { CorpSupplyItemForm } from "@shared/models/forms/corp-supply-item.form";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CorpSupplyItemHttpService } from "@shared/services/local-services/http/corp-supply-item-http.service";
import { CorpSupplyItemWrapperService } from "@shared/services/local-services/wrapper/corp-supply-item-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputChipsComponent } from "@ui/chips/input-chips/input-chips.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IInventoryMasterInventoryItemFilters } from "@shared/models/interfaces/filters/IInventoryMasterInventoryItemFilters";
import { InventoryTypeEnum } from "@shared/enums/inventory-master.enum";
import { InventoryMasterInventoryItemWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { InventoryMasterInventoryItemViewModel } from "@shared/models/view/inventory-master-inventory-item.view";
import { formatChipset } from "@shared/functions";
import { UnitViewModel } from "@shared/models/view/unit.view";
import { CategoryViewModel, SubCategoryViewModel } from "@shared/models/view/category.view";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

@Component({
	standalone: true,
	selector: "app-supply-create-base-info",
	templateUrl: "./supply-create-base-info.component.html",
	styleUrls: ["./supply-create-base-info.component.scss"],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "corpSupplyCatalog" },
		CorpSupplyItemWrapperService,
		CorpSupplyItemHttpService
	],
	imports: [
		CommonModule,
		TranslocoModule,
		IsEmptyPipe,
		ChipSetComponent,
		ReactiveFormsModule,
		CardComponent,
		BlockInfoComponent,
		TextInfoComponent,
		InputTextComponent,
		SelectComponent,
		CardInnerComponent,
		InputSlideToggleComponent,
		InputTextareaComponent
	]
})
export class SupplyCreateBaseInfoComponent extends BaseComponent implements OnInit {
	@Input() baseInfoFormControl: FormGroup<CorpSupplyItemForm> | FormGroup<CorpSupplyItemForm>;

	public disableNotificationOrder: any = true;
	public supplyItemId: string | number;
	public isLoading: boolean = false;
	public descMaxChar = TEXT_AREA_MAX_CHARS;
	public supplyItemUnit: AutoCompleteOption<any>[];
	public supplyItemUintLocal: AutoCompleteOption<any>[];
	public waitingTimeUnit: AutoCompleteOption<any>[] = [];
	public subCategory: AutoCompleteOption<any>[] = [];
	public supplyTypeOption: AutoCompleteOption<any>[] = [];
	public subCategoryOptionsMessage = this.translocoService.translate("please_select_category", {}, "corpSupplyCatalog");

	public activeLanguage = TranslationLanguageEnum.ENGLISH;
	public translationLanguageEnum = TranslationLanguageEnum;

	public itemIdFilters: IInventoryMasterInventoryItemFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		search_in: "item_id"
	};

	public itemNameFilters: IInventoryMasterInventoryItemFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		search_in: "item_name"
	};

	public isItemIdReload: boolean = false;
	public isItemNameReload: boolean = false;
  public inventoryTypeEnum = InventoryTypeEnum;

	constructor(
		private router: Router,
		private activateRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private supplyService: CorpSupplyItemWrapperService,
    private inventoryItemWrapperServices: InventoryMasterInventoryItemWrapperServices,
		private sharedWrapperService: SharedWrapperService
	) {
		super();
	}

  public itemIdListApi = (filters: any) => {
		filters.is_active = 1;
		this.itemIdFilters.selected_id ? (filters.selected_id = this.itemIdFilters.selected_id) : "";
    filters.inventory_type = this.itemIdFilters.inventory_type;

    if(!filters.inventory_type?.length) {
      return EMPTY;
    }
		return this.inventoryItemWrapperServices.getInventoryItemListItemIdAutocomplete(filters);
	};

	public itemNameListApi = (filters: any) => {
		filters.is_active = 1;
		this.itemNameFilters.selected_id ? (filters.selected_id = this.itemNameFilters.selected_id) : "";
    filters.inventory_type = this.itemNameFilters.inventory_type;

    if(!filters.inventory_type?.length) {
      return EMPTY;
    }
		return this.inventoryItemWrapperServices.getInventoryItemListAutocomplete(filters);
	};


	get isEdit() {
		return this.supplyItemId;
	}

	ngOnInit(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			this.supplyItemId = params.id;
			if (!!this.supplyItemId) {
				this.disableNotificationOrder = true;
			}
		});
	
		this.getSupplyType();
    this.getInventoryTypeEnumData();
	}

	private getSupplyType() {
		this.supplyService
			.getSupplyType({})
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.supplyTypeOption = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

  public getInventoryTypeEnumData() {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.INVENTORY_TYPE })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
          const medicineId = response.find(_x => _x.value == this.inventoryTypeEnum.SUPLLY)?.id;
          this.itemIdFilters.inventory_type = [medicineId];
          this.itemNameFilters.inventory_type = [medicineId];
          this.isItemIdReload = !this.isItemIdReload;
          this.isItemNameReload = !this.isItemNameReload;
        },
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public itemIdValueChanges(event: AutoCompleteOption<InventoryMasterInventoryItemViewModel>) {
		if (!event?.id) {
			this.itemIdFilters.selected_id = "";
      this.baseInfoFormControl.controls.inventory_item_name.setValue(null);
      this.setInventoryValues(null);
			return;
		}
    this.setInventoryValues(event.data);
    this.baseInfoFormControl.controls.inventory_item_name.setValue(event.id);
		this.itemNameFilters.selected_id = event.id;
		this.isItemNameReload = !this.isItemNameReload;
	}

	public itemNameValueChanges(event: AutoCompleteOption<InventoryMasterInventoryItemViewModel>) {
    if (!event?.id) {
			this.itemNameFilters.selected_id = "";
      this.baseInfoFormControl.controls.inventory_item_id.setValue(event.id);
      this.setInventoryValues(null);
			return;
		}
    this.setInventoryValues(event.data);
    this.baseInfoFormControl.controls.inventory_item_id.setValue(event.id);
		this.itemIdFilters.selected_id = event.id;
		this.isItemIdReload = !this.isItemIdReload;
	}

  private setInventoryValues(value: InventoryMasterInventoryItemViewModel | null) {
    this.baseInfoFormControl.controls.item_id.setValue(value?.item_id ?? "");
    this.baseInfoFormControl.controls.item_name_english.setValue(value?.item_name ?? "");
    this.baseInfoFormControl.controls.search_keyword.setValue(value?.search_keyword?.split(',')?.map(_x => _x.trim()) ?? []);

    this.baseInfoFormControl.controls.dispensing_unit_english.setValue(value?.dispensing_unit?.id ?? null);
    this.baseInfoFormControl.controls.dispensing_unit_local.setValue(value?.dispensing_unit?.id ?? null);

    this.baseInfoFormControl.controls.category.setValue(value?.category?.id ?? null);
    this.baseInfoFormControl.controls.sub_category.setValue(value?.sub_category?.id ?? null);
    this.baseInfoFormControl.controls.inventory_item_info.setValue(value);
  }

  public get dispensingUnit(): UnitViewModel {
		return this.baseInfoFormControl.controls.inventory_item_info.value?.dispensing_unit ?? {} as any
	}

  public get categoryData(): CategoryViewModel {
		return this.baseInfoFormControl.controls.inventory_item_info.value?.category ?? {} as any
	}

  public get subCategoryData(): SubCategoryViewModel {
		return this.baseInfoFormControl.controls.inventory_item_info.value?.sub_category ?? {} as any
	}

  public get formattedKeywords() {
		return formatChipset(this.baseInfoFormControl.controls.search_keyword.value ?? []);
	}

  public get isActiveEN(): boolean {
    return this.translocoService.getActiveLang() === this.translationLanguageEnum.ENGLISH;
  }

	public showNotificationOrder(data: MatSlideToggleChange) {
		if (data.checked) {
			this.baseInfoFormControl?.controls["order_confirm_text"].enable();
		} else {
			if (!this.isEdit) this.baseInfoFormControl?.controls["order_confirm_text"].reset();
		}
		this.disableNotificationOrder = !data.checked;
		this.baseInfoFormControl?.updateValueAndValidity();
	}

}
