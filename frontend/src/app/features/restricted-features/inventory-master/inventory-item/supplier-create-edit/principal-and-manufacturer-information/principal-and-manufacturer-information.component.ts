import { EMPTY, finalize, Subject, takeUntil } from "rxjs";

import {
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	Input,
	OnChanges,
	OnInit,
	SimpleChanges
} from "@angular/core";
import { FormGroup } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { SupplierTypeEnum } from "@shared/enums/inventory-master.enum";
import { IInventoryMasterInventoryItemsSupplierCreateEditForm } from "@shared/models/forms/inventory-master-inventory-items-supplier-create-edit.form";
import { IInventoryMasterSupplierFilters } from "@shared/models/interfaces/filters/IInventoryMasterSupplierFilters";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterSupplierManagementHttpServices } from "@shared/services/local-services/http/inventory-master-supplier-management-http.service";
import { InventoryMasterSupplierManagementWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-supplier-management-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";

@Component({
	selector: "app-principal-and-manufacturer-information",
	templateUrl: "./principal-and-manufacturer-information.component.html",
	styleUrls: ["./principal-and-manufacturer-information.component.scss"],
	host: {
		class: "grid grid-cols-5"
	},
	providers: [InventoryMasterSupplierManagementWrapperServices, InventoryMasterSupplierManagementHttpServices],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class PrincipalAndManufacturerInformationComponent extends BaseComponent implements OnInit, OnChanges {
	@Input({ required: true }) supplierForm: FormGroup<IInventoryMasterInventoryItemsSupplierCreateEditForm>;

	public supplierTypeEnum = SupplierTypeEnum;
	public contactPersonsOptions: AutoCompleteOption<any>[] = [];

	public pricipleSupplierIdFilter: IInventoryMasterSupplierFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "supplier_id"
	};

	public pricipleSupplierNameFilter: IInventoryMasterSupplierFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "supplier_name"
	};

	public manufacturerSupplierIdFilter: IInventoryMasterSupplierFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "supplier_id"
	};

	public manufacturerSupplierNameFilter: IInventoryMasterSupplierFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "supplier_name"
	};
	public supplierTypeOptions: Array<AutoCompleteOption<any>> = [];

	constructor(
		private _cdr: ChangeDetectorRef,
		private sharedWrapperService: SharedWrapperService,
		private inventoryMasterSupplierManagementWrapperServices: InventoryMasterSupplierManagementWrapperServices
	) {
		super();
	}

	private destroy$ = new Subject<void>();

	ngOnInit() {
		this.watchVendorIdsSelectionChanges();
    this.getEnumData();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["supplierForm"] && !changes["supplierForm"].firstChange) {
			if (this.supplierForm.controls.principalIds.valid) {
				this.getContactPersonListByVendor(this.supplierForm.controls.principalIds.value!, "principal");
			}
			if (this.supplierForm.controls.manufacturerIds.valid) {
				this.getContactPersonListByVendor(this.supplierForm.controls.manufacturerIds.value!, "manufacturer");
			}
		}
	}

	public getEnumData() {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.SUPPLIER_TYPE })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: supplierTypes => {
					this.supplierTypeOptions = supplierTypes;
				}
			});
	}

	public principleListApiById = (pageConfig: IInventoryMasterSupplierFilters) => {
		const supplierTypes = this.supplierTypeOptions
			.filter(_x => _x.value === SupplierTypeEnum.PRINCIPAL || _x.value === SupplierTypeEnum.PRINCIPAL_MANUFACTURER)
			.map(_y => _y.id);

		pageConfig.supplier_type = supplierTypes;
		pageConfig.company_status = 1;
		if (!pageConfig.supplier_type?.length) {
			return EMPTY;
		}

		return this.inventoryMasterSupplierManagementWrapperServices
			.getSupplierListAutoCompeleteOptionsById(pageConfig)
			.pipe(
				finalize(() => {
					this._cdr.markForCheck();
				})
			);
	};

	public principleListApiByName = (pageConfig: IInventoryMasterSupplierFilters) => {
		const supplierTypes = this.supplierTypeOptions
			.filter(_x => _x.value === SupplierTypeEnum.PRINCIPAL || _x.value === SupplierTypeEnum.PRINCIPAL_MANUFACTURER)
			.map(_y => _y.id);

		pageConfig.supplier_type = supplierTypes;
		pageConfig.company_status = 1;
		if (!pageConfig.supplier_type?.length) {
			return EMPTY;
		}

		return this.inventoryMasterSupplierManagementWrapperServices
			.getSupplierListAutoCompeleteOptionsByName(pageConfig)
			.pipe(
				finalize(() => {
					this._cdr.markForCheck();
				})
			);
	};

	public manufactureListApiById = (pageConfig: IInventoryMasterSupplierFilters) => {
		const supplierTypes = this.supplierTypeOptions
			.filter(_x => _x.value === SupplierTypeEnum.MANUFACTURER || _x.value === SupplierTypeEnum.PRINCIPAL_MANUFACTURER)
			.map(_y => _y.id);

		pageConfig.supplier_type = supplierTypes;
		pageConfig.company_status = 1;
		if (!pageConfig.supplier_type?.length) {
			return EMPTY;
		}

		return this.inventoryMasterSupplierManagementWrapperServices
			.getSupplierListAutoCompeleteOptionsById(pageConfig)
			.pipe(
				finalize(() => {
					this._cdr.markForCheck();
				})
			);
	};

	public manufactureListApiByName = (pageConfig: IInventoryMasterSupplierFilters) => {
		const supplierTypes = this.supplierTypeOptions
			.filter(_x => _x.value === SupplierTypeEnum.MANUFACTURER || _x.value === SupplierTypeEnum.PRINCIPAL_MANUFACTURER)
			.map(_y => _y.id);

		pageConfig.supplier_type = supplierTypes;
		pageConfig.company_status = 1;
		if (!pageConfig.supplier_type?.length) {
			return EMPTY;
		}

		return this.inventoryMasterSupplierManagementWrapperServices
			.getSupplierListAutoCompeleteOptionsByName(pageConfig)
			.pipe(
				finalize(() => {
					this._cdr.markForCheck();
				})
			);
	};

	watchVendorIdsSelectionChanges() {
		this.supplierForm
			.get("vendorIds")!
			.valueChanges.pipe(takeUntil(this.destroy$))
			.subscribe(value => {
				if (value) {
					this.supplierForm.controls.principalIds.enable({ emitEvent: false });
				} else {
					this.supplierForm.controls.principalIds.disable({ emitEvent: false });
				}
				this._cdr.detectChanges();
			});
	}

	protected onPrincipalIdChanges(data?: AutoCompleteOption<any>) {
		this.supplierForm.controls.principalIds.setValue(data?.id);
		this.supplierForm.controls.principalSupplierId.setValue(data?.value as string);
		this.supplierForm.controls.principalName.setValue(data?.data?.supplier_name);
		this.getContactPersonListByVendor(data?.id, "principal");
		this._cdr.detectChanges();
	}

	protected onManufacturerIdChanges(data?: AutoCompleteOption<any>) {
		this.supplierForm.controls.manufacturerIds.setValue(data?.id);
		this.supplierForm.controls.manufacturerSupplierId.setValue(data?.value as string);
		this.supplierForm.controls.manufacturerName.setValue(data?.data?.supplier_name);
		this.getContactPersonListByVendor(data?.id, "manufacturer");
		this._cdr.detectChanges();
	}

	private getContactPersonListByVendor(Id: number, type?: string): void {
		if (Id) {
			const filter = { supplier_id: Id };
			this.inventoryMasterSupplierManagementWrapperServices
				.getContactPersonList(filter)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: (response: { content: any[] }) => {
						this.contactPersonsOptions = response.content
							.filter(item => item.is_pinned === 1)
							.map(
								(res: any) =>
									({
										id: res.id,
										value: res.person_name,
										data: res
									} as AutoCompleteOption<any>)
							);
						if (type === "principal") {
							this.supplierForm.controls.principalContactPersonId.setValue(this.contactPersonsOptions[0]?.id);
							this.supplierForm.controls.principalContactPersonName.setValue(
								this.contactPersonsOptions[0]?.value as string
							);
						} else if (type === "manufacturer") {
							this.supplierForm.controls.manufacturerContactPersonId.setValue(this.contactPersonsOptions[0]?.id);
							this.supplierForm.controls.manufacturerContactPersonName.setValue(
								this.contactPersonsOptions[0]?.value as string
							);
						}
					},
					error: err => {
						console.error("Failed to fetch contact person list:", err);
					}
				});
		}
	}
}
