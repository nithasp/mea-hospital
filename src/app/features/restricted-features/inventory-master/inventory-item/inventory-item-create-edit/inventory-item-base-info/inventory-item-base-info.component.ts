import { EMPTY, finalize, forkJoin } from "rxjs";

import { ChangeDetectorRef, Component, Input, OnInit } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TAB_LOAD_DELAY } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { InventoryTypeEnum } from "@shared/enums/inventory-master.enum";
import { UploadDocumentEnum, UploadImageEnum } from "@shared/enums/upload-file.enum";
import { formatLocalDateTime, openFileInNewTab } from "@shared/functions";
import { InventoryMasterInventoryItemForm } from "@shared/models/forms/inventory-master-inventory-item.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IChipInputs } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-inventory-item-base-info",
	templateUrl: "./inventory-item-base-info.component.html",
	styleUrls: ["./inventory-item-base-info.component.scss"]
})
export class InventoryItemBaseInfoComponent extends BaseComponent implements OnInit {
	@Input() isEdit: boolean;
	@Input() isView: boolean;
	@Input() keyWords: IChipInputs[] = [];
	@Input() type: string;
	@Input() basicInfoForm: FormGroup<InventoryMasterInventoryItemForm>;
	@Input() itemDetails: any;

	public fileResultTabs: { tabName: string; key: string }[] = [];
	public imageGalleryControl = new FormControl([]);
	public documentControl = new FormControl();
	public uploadDocumentEnum = UploadDocumentEnum;
	public uploadImageEnum = UploadImageEnum;
	public activeFileTab: string = "image";
	public inventoryType: Array<AutoCompleteOption<any>> = [];
	public stockStatusOptions: Array<AutoCompleteOption<any>> = [];
	public ABCOptions: Array<AutoCompleteOption<any>> = [];
	public VEDOptions: Array<AutoCompleteOption<any>> = [];
	public subCategoryOptions: any[] = [];
	public isLoading: boolean;
	public isSubCateLoading: boolean;
	public imagesSource: any;

	public categoryFilter: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		search_in: "category_name",
		module: "inventory",
		type: "Inventory Category"
	};

	public subCategoryFilter: ICommonFiltersV2 = {
		is_active: 1
	};

	public dispensingUnitFilters: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		search_in: "unit_english,unit_local",
		module: "inventory",
		type: "dispense-unit"
	};

	public isFileAdded: boolean;
	public formatLocalDateTime = formatLocalDateTime;
	public inventoryTypeEnum = InventoryTypeEnum;
	public isDispensingUnitReload: boolean = false;
	public isCategoryReload: boolean = false;

	constructor(
		private sharedWrapperService: SharedWrapperService,
		private utilityService: UtilityService,
		private cdRef: ChangeDetectorRef
	) {
		super();
	}

	ngOnInit(): void {
		this.getEnumData();
		setTimeout(() => {
			this.fileResultTabs = [
				{
					tabName: "image",
					key: "image"
				},
				{
					tabName: "document",
					key: "document"
				}
			];
		}, TAB_LOAD_DELAY);

		if ((this.isEdit || this.isView) && this.itemDetails) {
			if (this.itemDetails.category?.id) {
				this.getSubCategoryAPIs(this.itemDetails.category.id);
			}

			if (this.itemDetails.search_keyword) {
				const keywordsArray = this.itemDetails.search_keyword.split(",").map((keyword: string) => keyword.trim());
				this.basicInfoForm.controls.search_keyword.setValue(keywordsArray);
			}

			// images
			if (this.itemDetails.image) {
				const file = this.itemDetails.image.map((img: any) => img);
				this.imageGalleryControl.setValue(file);
			}
			// doucuments
			if (this.itemDetails.document) {
				const file = this.itemDetails.document.map((file: any) => file);
				this.documentControl.setValue(file);
				this.isFileAdded = true;
			}
		}
	}

	public tabChanges(tabKey: string) {
		this.activeFileTab = tabKey;
	}

	public fileRemoved(bucketId: any) {
		if (!bucketId) return;

		this.sharedWrapperService
			.deleteDocumentFileByEndpointNIds("inventory/item-info", parseInt(bucketId))
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.utilityService.showSnackBarCloseLabel(res.data);
					const documentIds = this.basicInfoForm.controls.document.getRawValue();
					const updatedDocumentIds = documentIds!.filter(id => id !== parseInt(bucketId));

					this.basicInfoForm.controls.document.setValue(updatedDocumentIds);
					this.itemDetails.document = this.itemDetails.document.filter((file: { id: any }) => file.id !== bucketId);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public fileAdded(file: any) {
		const files = this.documentControl.value;
		const filesArray = this.basicInfoForm.controls.document.value || [];

		if (files) {
			files.forEach((img: any) => {
				if (!filesArray.includes(img.id)) {
					filesArray.push(img.id);
				}
			});
		}

		this.basicInfoForm.controls.document.setValue(filesArray);
	}

	public onFileUploading(): void {
		const images = this.imageGalleryControl.value;
		const imageArray = this.basicInfoForm.controls.image.value || [];
		if (images) {
			images.forEach((img: any) => {
				if (!imageArray.includes(img.id)) {
					imageArray.push(img.id);
				}
			});
		}
		this.basicInfoForm.controls.image.setValue(imageArray);
	}

	public onFileDeleting(data: any) {
		let imageArray = this.basicInfoForm.controls.image.value || [];
		imageArray = imageArray.filter((id: number) => id !== data);
		this.basicInfoForm.controls.image.setValue(imageArray);
	}

	public getEnumData() {
		const inventoryType: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.INVENTORY_TYPE };
		const stockStatus: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.STOCK_STATUS };
		const inventoryABC: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.INVENTORY_ABC };
		const inventoryVED: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.INVENTORY_VED };

		forkJoin([
			this.sharedWrapperService.getEnumType(inventoryType),
			this.sharedWrapperService.getEnumType(stockStatus),
			this.sharedWrapperService.getEnumType(inventoryABC),
			this.sharedWrapperService.getEnumType(inventoryVED)
		])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: ([inventoryType, stockStatus, inventoryABC, inventoryVED]) => {
					this.inventoryType = inventoryType;
					this.getInventoryIds();
					this.stockStatusOptions = stockStatus;
					this.ABCOptions = inventoryABC;
					this.VEDOptions = inventoryVED;
				}
			});
	}

	public inventoryTypeSelectionChange(data: any) {
		if (!data?.id) return;

		this.isDispensingUnitReload = true;
		this.isCategoryReload = true;
		this.basicInfoForm.controls.inventory_type.setValue(data.id);
		this.basicInfoForm.controls.dispensing_unit.setValue(null);
		this.basicInfoForm.controls.category.setValue(null);
		this.basicInfoForm.controls.sub_category.setValue(null);
	}

	public dispensingUnitApi = (filters: any) => {
		filters.is_active = 1;

		const selectedInventoryType = this.inventoryType.find(
			_x => _x.id == this.basicInfoForm.controls.inventory_type.value
		);

		if (!selectedInventoryType?.value) {
			return EMPTY;
		}

		if (selectedInventoryType?.value === this.inventoryTypeEnum.MEDICINE) {
			(filters.module = "pharmacy"), (filters.type = "dispensing");
		} else if (selectedInventoryType?.value === this.inventoryTypeEnum.SUPLLY) {
			(filters.module = "supply"), (filters.type = "dispensing");
		} else if (selectedInventoryType?.value === this.inventoryTypeEnum.CONSUMABLE) {
			(filters.module = "consumable"), (filters.type = "dispensing");
		} else {
			(filters.module = this.dispensingUnitFilters.module), (filters.type = this.dispensingUnitFilters.type);
		}
		this.isDispensingUnitReload = false;

		return this.sharedWrapperService.getUnitAutoCompeleteOptions(filters);
	};

	public categoryListAPI = (filters: any) => {
		filters.is_active = 1;

		const selectedInventoryType = this.inventoryType.find(
			_x => _x.id == this.basicInfoForm.controls.inventory_type.value
		);

		if (!selectedInventoryType?.value) {
			return EMPTY;
		}

		if (selectedInventoryType?.value === this.inventoryTypeEnum.MEDICINE) {
			(filters.module = "pharmacy"), delete filters.type;
		} else if (selectedInventoryType?.value === this.inventoryTypeEnum.SUPLLY) {
			(filters.module = "supply"), delete filters.type;
		} else if (selectedInventoryType?.value === this.inventoryTypeEnum.CONSUMABLE) {
			(filters.module = "consumable"), delete filters.type;
		} else {
			(filters.module = this.categoryFilter.module), (filters.type = this.categoryFilter.type);
		}
		this.isCategoryReload = false;

		return this.sharedWrapperService.getCategoriesAutoCompleteOptions(filters);
	};

	public categorySelectionChange(data: any) {
		if (!data?.id) return;

		this.basicInfoForm.controls.sub_category.reset();
		this.getSubCategoryAPIs(data?.id);
		this.isSubCateLoading = true;
	}

	public getSubCategoryAPIs(id: number): void {
		this.subCategoryFilter.parent_id = id;

		this.sharedWrapperService
			.getSubcategoriesAutoCompleteOptions(this.subCategoryFilter)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isSubCateLoading = false;
				})
			)
			.subscribe({
				next: subCategories => {
					this.subCategoryOptions = (subCategories as any).content as AutoCompleteOption<any>[];
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data ?? err.error ?? err)
			});
	}

	public getInventoryIds() {
		const typeName = this.utilityService.normalizeString(this.type);
		const relevantId = this.inventoryType.find(item => {
			const itemValue = this.utilityService.normalizeString(item.value as string);
			return itemValue.includes(typeName);
		})?.id;
		this.basicInfoForm.controls.inventory_type.setValue(relevantId);
		this.isDispensingUnitReload = true;
		this.isCategoryReload = true;
	}

	openFile(bucketId: any) {
		this.sharedWrapperService
			.getDocuments("application/image", `bucket/${bucketId}`)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					openFileInNewTab(res);
				}
			});
	}
}
