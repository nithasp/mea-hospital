import { finalize } from "rxjs";

import {
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	Input,
	OnChanges,
	OnInit,
	SimpleChanges,
	ViewChild
} from "@angular/core";
import { FormGroup } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { IInventoryMasterInventoryItemsSupplierCreateEditForm } from "@shared/models/forms/inventory-master-inventory-items-supplier-create-edit.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterSupplierManagementHttpServices } from "@shared/services/local-services/http/inventory-master-supplier-management-http.service";
import { InventoryMasterSupplierManagementWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-supplier-management-wrapper.service";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IInventoryMasterVendorFilters } from "@shared/models/interfaces/filters/IInventoryMasterVendorFilters";

@Component({
	selector: "app-vendor-and-price-information",
	templateUrl: "./vendor-and-price-information.component.html",
	styleUrls: ["./vendor-and-price-information.component.scss"],
	host: {
		class: "grid grid-cols-4 gap-4"
	},
	providers: [
		InventoryMasterSupplierManagementWrapperServices,
		InventoryMasterSupplierManagementHttpServices,
		SharedWrapperService
	],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class VendorAndPriceInformationComponent extends BaseComponent implements OnInit, OnChanges {
	@Input({ required: true }) supplierForm: FormGroup<IInventoryMasterInventoryItemsSupplierCreateEditForm>;

	@ViewChild("vendorIdSelect") private _vendorIdSelect: SelectComponent;
	@ViewChild("vendorNameSelect") private _vendorNameSelect: SelectComponent;
	@ViewChild("skuSelect") private _skuSelect: SelectComponent;

  public vendorListIdFilter: IInventoryMasterVendorFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
    search_in: "vendor_id"
	};

  public vendorListNameFilter: IInventoryMasterVendorFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
    search_in: "vendor_name"
	};

	public unitOptions: Array<AutoCompleteOption<any>> = [];

	constructor(
		private _cdr: ChangeDetectorRef,
		private inventoryMasterSupplierManagementWrapperServices: InventoryMasterSupplierManagementWrapperServices,
		private sharedWrapperService: SharedWrapperService,
		private utilityService: UtilityService
	) {
		super();
	}

	ngOnChanges(changes: SimpleChanges): void {
		setTimeout(() => {
			this._cdr.markForCheck();
		});
	}

	ngOnInit() {
		this.getEnumData();
	}

  public vendorListApiById = (filter: IInventoryMasterVendorFilters) => {
		filter.company_status = 1;
		return this.inventoryMasterSupplierManagementWrapperServices
			.getVendorListAutoCompeleteOptionsById({
				...filter
			})
			.pipe(
				finalize(() => {
					this._cdr.markForCheck();
				})
			);
	};

	public vendorListApiByName = (filter: IInventoryMasterVendorFilters) => {
		filter.company_status = 1;
		return this.inventoryMasterSupplierManagementWrapperServices
			.getVendorListAutoCompeleteOptionsByName({
				...filter
			})
			.pipe(
				finalize(() => {
					this._cdr.markForCheck();
				})
			);
	};

  public getEnumData() {
		const unitItems: any = {
			page_no: 1,
			page_size: DEFAULT_PAGE_SIZE,
			is_active: 1,
			module: "inventory",
			type: "sku-unit"
		};
		this.sharedWrapperService
			.getUnitAutoCompeleteOptions(unitItems)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.unitOptions = (response as any).content;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	calculatePricePerUnit() {
		const skuToDu = this.supplierForm.controls.skuToDu.value;
		const purchasePrice = this.supplierForm.controls.purchasePrice.value;
		if (!skuToDu || !purchasePrice) return;
		if (skuToDu && purchasePrice && skuToDu) {
			const pricePerUnit = Number(purchasePrice ?? 0) / Number(skuToDu ?? 0);
			this.supplierForm.controls.pricePerUnit.setValue(pricePerUnit);
		}
	}

	protected onVendorIdChanges(data: AutoCompleteOption<any>) {
		if (!data) return;

		this.supplierForm.controls.vendorIds.setValue(data?.id);
		this.supplierForm.controls.vendorId.setValue(data.data?.vendor_id);
		this.supplierForm.controls.vendorName.setValue(data.data?.vendor_name);
		this.supplierForm.controls.vatTypeIds.setValue(data?.data?.vat_type?.id);
		this.supplierForm.controls.vatType.setValue(data?.data?.vat_type?.name);
		this.supplierForm.controls.companyRemarkIds.setValue(data?.data?.company_remark?.id);
		this.supplierForm.controls.companyRemark.setValue(data?.data?.company_remark?.company_remark_name);
		this.supplierForm.controls.deliveryDays.setValue(data?.data?.default_days);
		this.getContactPersonListByVendor(data.data?.id);

		this._vendorNameSelect.setData();
	}

	protected onVendorNameChanges(data?: AutoCompleteOption<any>) {
		if (!data) return;

		this.supplierForm.controls.vendorIds.setValue(data?.id);
		this.supplierForm.controls.vendorName.setValue(data.value as string);
		this.supplierForm.controls.vendorId.setValue(data.data?.vendor_id);
		this.supplierForm.controls.vatTypeIds.setValue(data?.data?.vat_type?.id);
		this.supplierForm.controls.vatType.setValue(data?.data?.vat_type?.name);
		this.supplierForm.controls.companyRemarkIds.setValue(data?.data?.company_remark?.id);
		this.supplierForm.controls.companyRemark.setValue(data?.data?.company_remark?.company_remark_name);
		this.supplierForm.controls.deliveryDays.setValue(data?.data?.default_days);
		this.getContactPersonListByVendor(data.data?.id);

		this._vendorIdSelect.setData();
	}

	protected onUnitChanges(data?: AutoCompleteOption<any>) {
		if (!data) return;
		this.supplierForm.controls.unitName.setValue(data.value as string);
	}

	private getContactPersonListByVendor(Id: number): void {
		if (Id) {
			const filter = { vendor_id: Id };
			this.inventoryMasterSupplierManagementWrapperServices
				.getContactPersonList(filter)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: (response: { content: any[] }) => {
						const pinnedContacts = response.content.filter(item => item.is_pinned === 1);

						if (pinnedContacts.length && response.content) {
							const contactDetails = pinnedContacts.map(({ id, person_name }) => ({ id, person_name }));
							this.supplierForm.controls.contactPerson.setValue(contactDetails?.[0].person_name as string);
							this.supplierForm.controls.contactPersonIds.setValue(contactDetails?.[0].id as number);
						} else {
							this.supplierForm.controls.contactPerson.reset();
							this.supplierForm.controls.contactPersonIds.reset();
						}
					},
					error: err => {
						console.error("Failed to fetch contact person list:", err);
					}
				});
		}
	}
}
