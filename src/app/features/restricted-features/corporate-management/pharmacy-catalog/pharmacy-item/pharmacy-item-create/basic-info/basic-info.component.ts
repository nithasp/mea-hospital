import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormGroup, Validators } from "@angular/forms";
import { MatSlideToggleChange } from "@angular/material/slide-toggle";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CATALOG_CONFIG } from "@shared/constants/catalog-config";
import { DEFAULT_PAGE_SIZE, TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { InventoryTypeEnum } from "@shared/enums/inventory-master.enum";
import { UploadImageEnum } from "@shared/enums/upload-file.enum";
import { getCurrentLocalDateTime } from "@shared/functions/date.functions";
import { copyText, formatChipset } from "@shared/functions/utility.functions";
import { CorpPharmacyItemForm } from "@shared/models/forms/corp-pharmacy-item.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IInventoryMasterInventoryItemFilters } from "@shared/models/interfaces/filters/IInventoryMasterInventoryItemFilters";
import { InventoryMasterInventoryItemViewModel } from "@shared/models/view/inventory-master-inventory-item.view";
import { UnitViewModel } from "@shared/models/view/unit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CorpPharmacyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-catalog-wrapper.servic";
import { InventoryMasterInventoryItemWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service";
import { IChipInputs } from "@ui/chips/chips.interfaces";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { EMPTY } from "rxjs";

@Component({
	selector: "app-basic-info",
	templateUrl: "./basic-info.component.html",
	styleUrls: ["./basic-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPharmacyCatalog" }]
})
export class BasicInfoComponent extends BaseComponent implements OnInit {

	@Input() baseInfoFormControl: FormGroup<CorpPharmacyItemForm>;
	@Input() keyWords: IChipInputs[] = [];
	@Input() genericName: IChipInputs[] = [];
	@Input() genericNameTH: IChipInputs[] = [];
	@Input() orderNotificationStatusText: string | null = "";
	@Input() isDuplicateCreate: boolean;
	@Input() isEdit: boolean = false;

	public startDate: string = getCurrentLocalDateTime();
	public isOrderNotificationPopover: boolean = false;
	public isActiveStatusPopover: boolean = false;
	public parentId: number;
	public descMaxChar = TEXT_AREA_MAX_CHARS;
	public disableNotificationOrder: boolean = true;
	public isLoading: boolean = false;
	public subCategory: AutoCompleteOption<any>[] = [];
	public uploadDocumentEnum = UploadImageEnum;
	public showQRFileUploads = true;
	public subCategoryOptionsMessage = this.translocoService.translate(
		"please_select_category",
		{},
		"corporateManagement"
	);

	public isOrderInactive: boolean;
	public isActiveStatusInactive: boolean;

	public unitStrengthFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "unit_local",
		module: CATALOG_CONFIG.PHARMACY.key,
		type: "strength",
		is_active: 1
	};

	public unitDosageFromFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "form_name",
		is_active: 1
	};

	public genericNameFilter: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "generic_name,generic_name_local",
		is_active: 1
	};

	public itemSource: IRadio[] = [
		{
			value: "local",
			label: "Local",
			thaiLabel: "ท้องถิ่น"
		},
		{
			value: "original",
			label: "Original",
			thaiLabel: "ต้นฉบับ"
		}
	];

	public drugItemIdFilters: IInventoryMasterInventoryItemFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		search_in: "item_id"
	};

	public drugItemNameFilters: IInventoryMasterInventoryItemFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		search_in: "item_name"
	};

	public isDrugItemIdReload: boolean = false;
	public isDrugItemNameReload: boolean = false;
  public inventoryTypeEnum = InventoryTypeEnum;

	constructor(
		private router: Router,
		private utilityService: UtilityService,
		private activateRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private corpPharmacyCatalogService: CorpPharmacyCatalogWrapperService,
		private inventoryItemWrapperServices: InventoryMasterInventoryItemWrapperServices,
		private sharedWrapperService: SharedWrapperService
	) {
		super();
	}

	public drugItemIdListApi = (filters: any) => {
		filters.is_active = 1;
		this.drugItemIdFilters.selected_id ? (filters.selected_id = this.drugItemIdFilters.selected_id) : "";
    filters.inventory_type = this.drugItemIdFilters.inventory_type;

    if(!filters.inventory_type?.length) {
      return EMPTY;
    }
		return this.inventoryItemWrapperServices.getInventoryItemListItemIdAutocomplete(filters);
	};

	public drugItemNameListApi = (filters: any) => {
		filters.is_active = 1;
		this.drugItemNameFilters.selected_id ? (filters.selected_id = this.drugItemNameFilters.selected_id) : "";
    filters.inventory_type = this.drugItemNameFilters.inventory_type;

    if(!filters.inventory_type?.length) {
      return EMPTY;
    }
		return this.inventoryItemWrapperServices.getInventoryItemListAutocomplete(filters);
	};

	public unitStrengthApi = (filters: ICommonFiltersV2 | any) => {
		filters.module = CATALOG_CONFIG.PHARMACY.key;
		filters.type = "strength";
		return this.corpPharmacyCatalogService.getUnitForAutocomplete(filters);
	};

	public dosageFromApi = (filters: ICommonFiltersV2 | any) => {
		return this.corpPharmacyCatalogService.getDosageForAutoComplete(filters);
	};

	public genericNameApi = (filters: ICommonFiltersV2) => {
		return this.corpPharmacyCatalogService.getGenericNameForAutocomplete(filters);
	};

	ngOnInit(): void {
		this.baseInfoFormControl.updateValueAndValidity();
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			if (!!params.id) {
				this.parentId = params.id;
				this.disableNotificationOrder = false;
			}
		});
		this.startDate = this.baseInfoFormControl.controls.start_date.value ?? getCurrentLocalDateTime();
		if (this.baseInfoFormControl.controls.order_confirm_text_status.value) {
			this.orderNotificationStatusText = this.baseInfoFormControl.controls.order_confirm_text.value;
		} else {
			this.baseInfoFormControl.controls.order_confirm_text.clearValidators();
		}
		this.setActiveStatus();

		this.setNotificationStatus();
    this.getInventoryTypeEnumData();
	}

	public getInventoryTypeEnumData() {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.INVENTORY_TYPE })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
          const medicineId = response.find(_x => _x.value == this.inventoryTypeEnum.MEDICINE)?.id;
          this.drugItemIdFilters.inventory_type = [medicineId];
          this.drugItemNameFilters.inventory_type = [medicineId];
          this.isDrugItemIdReload = !this.isDrugItemIdReload;
          this.isDrugItemNameReload = !this.isDrugItemNameReload;
        },
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public drugItemIdValueChanges(event: AutoCompleteOption<InventoryMasterInventoryItemViewModel>) {
		if (!event?.id) {
			this.drugItemIdFilters.selected_id = "";
      this.baseInfoFormControl.controls.inventory_item_name.setValue(null);
      this.setInventoryValues(null);
			return;
		}
    this.setInventoryValues(event.data);
    this.baseInfoFormControl.controls.inventory_item_name.setValue(event.id);
		this.drugItemNameFilters.selected_id = event.id;
		this.isDrugItemNameReload = !this.isDrugItemNameReload;
	}

	public drugItemNameValueChanges(event: AutoCompleteOption<InventoryMasterInventoryItemViewModel>) {
    if (!event?.id) {
			this.drugItemNameFilters.selected_id = "";
      this.baseInfoFormControl.controls.inventory_item_id.setValue(event.id);
      this.setInventoryValues(null);
			return;
		}
    this.setInventoryValues(event.data);
    this.baseInfoFormControl.controls.inventory_item_id.setValue(event.id);
		this.drugItemIdFilters.selected_id = event.id;
		this.isDrugItemIdReload = !this.isDrugItemIdReload;
	}

  private setInventoryValues(value: InventoryMasterInventoryItemViewModel | null) {
    this.baseInfoFormControl.controls.item_id.setValue(value?.item_id ?? "");
    this.baseInfoFormControl.controls.item_name.setValue(value?.item_name ?? "");
    this.baseInfoFormControl.controls.search_keyword.setValue(value?.search_keyword?.split(',')?.map(_x => _x.trim()) ?? []);

    this.baseInfoFormControl.controls.prescription_templates.controls.opd_prescription.controls.dispensing_unit.setValue(value?.dispensing_unit?.id ?? null);
    this.baseInfoFormControl.controls.prescription_templates.controls.ipd_prescription.controls.dispensing_unit.setValue(value?.dispensing_unit?.id ?? null);

    this.baseInfoFormControl.controls.drug_category.setValue(value?.category?.id ?? null);
    this.baseInfoFormControl.controls.drug_sub_category.setValue(value?.sub_category?.id ?? null);
    this.baseInfoFormControl.controls.maximum_dispensing_unit.setValue(value?.dispensing_unit?.id ?? null);
    this.baseInfoFormControl.controls.inventory_item_info.setValue(value);
  }

  public get formattedKeywords() {
		return formatChipset(this.baseInfoFormControl.controls.search_keyword.value ?? []);
	}

  public get dispensingUnit(): UnitViewModel {
		return this.baseInfoFormControl.controls.inventory_item_info.value?.dispensing_unit ?? {} as any
	}

	setActiveStatus() {
		if (this.baseInfoFormControl.controls.is_active.value) {
			this.baseInfoFormControl.controls.start_date.setValue(this.startDate);
			this.isActiveStatusInactive = false;
		} else {
			this.isActiveStatusInactive = true;
		}
	}

	setNotificationStatus() {
		if (this.baseInfoFormControl.controls.order_confirm_text_status.value) {
			this.baseInfoFormControl.controls.order_confirm_text.setValue(this.orderNotificationStatusText);
			this.isOrderInactive = false;
		} else {
			this.isOrderInactive = true;
		}
	}

	public showNotificationOrder(data: MatSlideToggleChange) {
		this.isOrderNotificationPopover = !data.checked;
		if (!data.checked) {
			this.baseInfoFormControl.controls.order_note.reset();

			this.baseInfoFormControl.controls.order_confirm_text.clearValidators();
			this.baseInfoFormControl.controls.order_confirm_text.reset();
			this.baseInfoFormControl.updateValueAndValidity();
		} else {
			this.isOrderInactive = false;
			this.baseInfoFormControl.controls.order_note.clearValidators();
			this.baseInfoFormControl.controls.order_note.reset();

			this.baseInfoFormControl.controls.order_confirm_text.setValidators([Validators.required]);
			this.baseInfoFormControl.controls.order_confirm_text.reset();
			this.baseInfoFormControl.updateValueAndValidity();
		}
		this.baseInfoFormControl.updateValueAndValidity();
	}

	public showActiveStatus(data: MatSlideToggleChange) {
		this.isActiveStatusPopover = !data.checked;

		if (!data.checked) {
			this.baseInfoFormControl.controls.active_status_note.setValidators([Validators.required]);
			this.baseInfoFormControl.controls.active_status_note.reset();
			this.baseInfoFormControl.controls.start_date.clearValidators();
			this.baseInfoFormControl.controls.start_date.reset();
			this.baseInfoFormControl.controls.start_date.setValue(this.startDate);
		} else {
			this.isActiveStatusInactive = false;
			this.baseInfoFormControl.controls.active_status_note.clearValidators();
			this.baseInfoFormControl.controls.active_status_note.reset();
			this.baseInfoFormControl.controls.start_date.setValidators([Validators.required]);
			this.baseInfoFormControl.controls.start_date.reset();
		}
		this.baseInfoFormControl.updateValueAndValidity();
	}

	public popOverClosed(type: string) {
		if (type === "notification") {
			this.isOrderNotificationPopover = false;
			if (!this.baseInfoFormControl.controls.order_note.value) {
				this.isOrderInactive = false;
				// this.baseInfoFormControl.controls.order_confirm_text_status.setValue(true);
			} else {
				this.isOrderInactive = true;
				// this.baseInfoFormControl.controls.order_confirm_text_status.setValue(false);
			}
		}
		if (type === "activeStatus") {
			this.isActiveStatusPopover = false;
			if (!this.baseInfoFormControl.controls.active_status_note.value) {
				this.isActiveStatusInactive = false;
				this.baseInfoFormControl.controls.is_active.setValue(true);
				this.baseInfoFormControl.controls.start_date.setValue(this.startDate);
			} else {
				this.isActiveStatusInactive = true;
				this.baseInfoFormControl.controls.is_active.setValue(false);
			}
		}
	}

	public onSaveOrderInactive() {
		this.isOrderInactive = true;
		this.popOverClosed("notification");
		this.baseInfoFormControl.controls.order_confirm_text.clearValidators();
		this.baseInfoFormControl.updateValueAndValidity();
	}

	public onSaveActiveStatus() {
		this.isActiveStatusInactive = true;
		this.baseInfoFormControl.controls.start_date.clearValidators();
		this.baseInfoFormControl.controls.start_date.reset();
		this.baseInfoFormControl.controls.start_date.setValue(this.startDate);
		this.baseInfoFormControl.updateValueAndValidity();
		this.popOverClosed("activeStatus");
	}

	public orFileUploading() {
		if (this.baseInfoFormControl.controls.qr_file.value.length > 0) {
			this.showQRFileUploads = false;
		} else {
			this.showQRFileUploads = true;
		}
	}

	public fileDeleting() {
		if (this.baseInfoFormControl.controls.qr_file.value.length > 0) {
			this.showQRFileUploads = false;
		} else {
			this.showQRFileUploads = true;
		}
	}

	public copyWebLink() {
		const webLink = this.baseInfoFormControl.controls.web_site_url.value ?? "";
		copyText(webLink);
		const successMessage = this.translocoService.translate("web_site_link_copy", {}, "corpPharmacyCatalog");
		this.utilityService.showSnackBarCloseLabel(successMessage);
	}
}
