import { EMPTY, finalize, shareReplay, switchMap, tap } from "rxjs";

import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, ViewChild } from "@angular/core";
import { AbstractControl, FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import {
	IInventoryMasterInventoryItemsSupplierCreateEditForm,
	InventoryMasterInventoryItemsSupplierCreateEditForm
} from "@shared/models/forms/inventory-master-inventory-items-supplier-create-edit.form";
import { InventoryItemSupplierPayload } from "@shared/models/payload/inventory-master-items-vendor-supplier.payload";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterInventoryItemStateService } from "@shared/services/local-services/state/inventory-master-inventory-item-state-service.service";
import { InventoryMasterInventoryItemWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { PromotionAndCriteriaInformationComponent } from "./promotion-and-criteria-information/promotion-and-criteria-information.component";

@Component({
	selector: "app-supplier-create-edit",
	templateUrl: "./supplier-create-edit.component.html",
	styleUrls: ["./supplier-create-edit.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class SupplierCreateEditComponent extends BaseComponent implements OnInit {
	protected isLoading: boolean = true;
	protected supplierForm: FormGroup<IInventoryMasterInventoryItemsSupplierCreateEditForm> = new FormGroup(
		new InventoryMasterInventoryItemsSupplierCreateEditForm()
	);
	protected paymentMethodEnumData: Array<AutoCompleteOption<any>>;
	protected isSubmitting: boolean;
	protected supplierGroupForm: FormGroup<{
		suppliersList: FormArray<FormGroup<IInventoryMasterInventoryItemsSupplierCreateEditForm>>;
	}>;

	@ViewChild(PromotionAndCriteriaInformationComponent) _promoandcriteria: PromotionAndCriteriaInformationComponent;
	public inventoryType: string;
	public isEdit: boolean;
	public isView: boolean;
	public supplierDetail: any;
	public isUpdateDetail: boolean = false;

	constructor(
		public _router: Router,
		public route: ActivatedRoute,
		private _sharedWrapperService: SharedWrapperService,
		private _cdr: ChangeDetectorRef,
		private _fb: FormBuilder,
		private _inventoryMasterInventoryItemWrapperServices: InventoryMasterInventoryItemWrapperServices,
		private _inventoryMasterInventoryItemStateService: InventoryMasterInventoryItemStateService,
		private _translocoService: TranslocoService,
		private _utilityService: UtilityService
	) {
		super();
	}

	ngOnInit() {
		this.inventoryType = this.route.snapshot.params["inventoryType"];
		this._inventoryMasterInventoryItemStateService.setInventoryItemType(this.inventoryType);

		this.isView = this.route.snapshot.data["isView"];
		this.isEdit = this.route.snapshot.data["isEdit"];
		this._inventoryMasterInventoryItemStateService.setInventoryItemMode(
			this.isEdit ? "edit" : this.isView ? "view" : null
		);
		this.initializeForm();

		this._getItemsListDetails();
	}

	initializeForm() {
		this.supplierGroupForm = this._fb.group({
			suppliersList: this._fb.array<FormGroup<IInventoryMasterInventoryItemsSupplierCreateEditForm>>([])
		});
	}

	get suppliers() {
		return this.supplierGroupForm.controls.suppliersList;
	}

	protected onAdd(): void {
		if (this.supplierForm.controls.vendorIds.valid) {
			const itemIDs = this.route.snapshot.params["id"];
			this.supplierForm.controls.inventory_item_info_id.setValue(itemIDs);
			this.suppliers.push(this.supplierForm);
			this._resetForm();
		}
	}

	private _resetForm() {
		this.supplierForm = new FormGroup(new InventoryMasterInventoryItemsSupplierCreateEditForm());
		setTimeout(() => {
			this._promoandcriteria.ngAfterViewInit();
		});
	}

	protected onUpdate(): void {
		if (this.supplierForm.controls.vendorIds.valid) {
			const supplierId = this.supplierForm.controls.id.value;

			const index = this.suppliers.controls.findIndex((control: AbstractControl) => {
				const formGroup = control as FormGroup;
				return formGroup.get("id")?.value === supplierId;
			});

			if (index !== -1) {
				this.suppliers.at(index).patchValue(this.supplierForm.value);
			} else {
				console.warn(`Supplier with ID ${supplierId} not found in suppliers list.`);
			}

			this._resetForm();
			this.isUpdateDetail = false;
		}
	}

	onSubmit() {
		this.isSubmitting = true;

		if (this.supplierGroupForm.value.suppliersList && Array.isArray(this.supplierGroupForm.value.suppliersList)) {
			const payload = InventoryItemSupplierPayload.mapFromFormModel(
				this.supplierGroupForm.controls.suppliersList.getRawValue() as any
			);

			this._inventoryMasterInventoryItemWrapperServices
				.createInventoryMasterVendorSupplier(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => {
						this.isSubmitting = false;
						this._cdr.markForCheck();
					})
				)
				.subscribe({
					next: res => {
						const successMessage = this._translocoService.translate(
							"supplier_created_successfully",
							{},
							"inventoryMasterInventoryItem"
						);
						this._utilityService.showSnackBarCloseLabel(successMessage);
						this._getItemsListDetails();
					},
					error: err => {
						this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
		}
	}

	private _getItemsListDetails() {
		const itemIDs = this.route.snapshot.params["id"];
		this._inventoryMasterInventoryItemStateService.setInventoryItemId(itemIDs);

		this.isLoading = true;

		this._sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.PAYMENT_METHOD })
			.pipe(
				shareReplay(),
				tap(res => {
					this.paymentMethodEnumData = res;
				})
			)
			.pipe(
				switchMap(() =>
					this.isEdit || this.isView
						? this._inventoryMasterInventoryItemWrapperServices.getInventoryMasterSupplierByItemIds(Number(itemIDs))
						: EMPTY
				),
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe({
				next: response => {
					this.supplierDetail = response.content;
					this.suppliers.clear();
					this.supplierDetail.forEach((detail: any) => {
						const group = this.createFormGroup(detail);
						this.suppliers.push(group);
					});
				},
				error: err => {
					console.error("Error encountered:", err);
					this._utilityService.displayErrorSnackbarWithMessage(err.error?.data || "An unexpected error occurred");
				}
			});
	}

	createFormGroup(detail: any): FormGroup<IInventoryMasterInventoryItemsSupplierCreateEditForm> {
		return new FormGroup(
			InventoryMasterInventoryItemsSupplierCreateEditForm.mapFromHttpModel(detail, this.paymentMethodEnumData)
		);
	}

	editSupplier(index: number, edit: boolean): void {
		this.supplierForm = this.suppliers.at(index);
		this.supplierForm.updateValueAndValidity();
		this.isUpdateDetail = edit;
	}
}
