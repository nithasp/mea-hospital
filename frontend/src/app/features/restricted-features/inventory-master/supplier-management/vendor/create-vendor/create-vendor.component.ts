import { finalize } from "rxjs";

import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { AddressV2Form } from "@shared/models/forms/addressv2.form";
import {
	InventoryMasterSupplierManagementVendorForm,
	InventoryMasterSupplierManagementVendorFormModel
} from "@shared/models/forms/inventory-master-supplier-management-vendor.form";
import { InventoryMasterSupplierManagementVendorPayload } from "@shared/models/payload/inventory-master-supplier-management-vendor.payload";
import { AddressV2ViewModal } from "@shared/models/view/addressV2.view";
import { InventoryMasterSupplierVendorViewModel } from "@shared/models/view/inventory-master-vendor.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { InventoryMasterSupplierManagementWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-supplier-management-wrapper.service";

import { DuplicateFormsTransferService } from "../../shared/duplicate-popup/duplicate-forms-service";

@Component({
	selector: "app-create-vendor",
	templateUrl: "./create-vendor.component.html",
	styleUrls: ["./create-vendor.component.scss"]
})
export class CreateVendorComponent extends BaseComponent implements OnInit {
	public vendorForm: FormGroup<InventoryMasterSupplierManagementVendorForm>;
	public isLoading: boolean = true;
	public isEditMode: boolean = false;
	public isViewMode: boolean = false;
	public vendorId: number;
	public vendorData: InventoryMasterSupplierVendorViewModel = new InventoryMasterSupplierVendorViewModel();
	public addressForm: FormGroup<AddressV2Form>;
	public vendorAddressData: AddressV2ViewModal = new AddressV2ViewModal();
	public isDuplicateMode: any;

	constructor(
		private fb: FormBuilder,
		private inventoryMasterSupplierManagementWrapperServices: InventoryMasterSupplierManagementWrapperServices,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private activateRoute: ActivatedRoute,
		private router: Router,
		private formService: FormService,
		private breadcrumbV2: BreadcrumbV2Helper,
		private dataTransferService: DuplicateFormsTransferService
	) {
		super();
	}

	ngOnInit(): void {
		this.setBreadcrumbV2();
		this.vendorId = this.activateRoute.snapshot.params["vendorID"];
		this.isDuplicateMode = this.router.url.includes("duplicate") && this.activateRoute.snapshot.params["vendorID"];
		this.isEditMode = this.activateRoute.snapshot.url[0].path === "edit";
		this.isViewMode = this.activateRoute.snapshot.url[0].path === "view";
		this.initializeForm();
		this.isEditMode || this.isViewMode || this.isDuplicateMode ? this.getVendorDetails() : (this.isLoading = false);
	}

	public initializeForm() {
		this.vendorForm = this.fb.group<InventoryMasterSupplierManagementVendorForm>(
			new InventoryMasterSupplierManagementVendorForm()
		);
		this.addressForm = this.fb.group<AddressV2Form>(new AddressV2Form());
	}

	public getVendorDetails() {
		const vendorID = this.activateRoute.snapshot.params["vendorID"];
		if (!vendorID) return;

		this.isLoading = true;
		this.inventoryMasterSupplierManagementWrapperServices
			.getInventoryMasterVendorById(Number(vendorID))
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.vendorData = response;

					const mappedData = InventoryMasterSupplierManagementVendorFormModel.mapFromViewModel(response);
					this.vendorAddressData = InventoryMasterSupplierManagementVendorFormModel.mapAddressFromViewModel(response);

					this.vendorForm.patchValue(mappedData);
					this.formService.setInitialFormValue(mappedData);
					this.isDuplicateMode ? this.formatControlsForDuplicate() : "";
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public formatControlsForDuplicate(): void {
		this.dataTransferService
			.getData()
			.pipe(this.pickFirstOrUntil())
			.subscribe(data => {
				if (data) {
					this.vendorForm.controls.vendor_id.patchValue(data.id);
					this.vendorForm.controls.vendor_name.patchValue(data.name);
				}
			});
		this.vendorForm.controls.reference_code.reset();
		this.vendorForm.controls.company_remark.reset();
		this.vendorForm.controls.main_field.reset();
		this.vendorForm.controls.customer_id.reset();
		this.vendorForm.controls.account_number.reset();
		this.vendorForm.controls.bank_name.reset();
		this.vendorForm.controls.paymentmethods.reset([]);
		this.vendorForm.controls.term_of_payment.reset();
		this.vendorForm.controls.vat_type.reset();
		this.vendorForm.controls.default_days.reset();
		this.vendorForm.controls.minimum_amount.reset();
		this.vendorForm.controls.minimum_amount_status.reset();
		this.vendorForm.controls.discount_rate_per_bill.reset();
		this.vendorForm.controls.discount_rate_per_bill_status.reset();
		this.vendorForm.controls.alert_setting.reset();
		this.vendorForm.controls.alert_message.reset();
		this.vendorForm.controls.company_status.reset();
		this.vendorForm.controls.create_date.reset();
		this.vendorForm.controls.principal.clear();
		this.vendorForm.controls.manufacturer.clear();
	}

	onActions() {
		if (this.isViewMode) {
			this.isEditMode = true;
			this.isViewMode = false;
			this.router.navigateByUrl(`inventory-master/supplier-management/vendor/edit/${this.vendorId}`);
		} else {
			this.onSubmit();
		}
	}

	onSubmit(): void {
		if (!this.vendorForm.valid) {
			this.vendorForm.markAllAsTouched();
			this.utilityService.scrollToError();
			return;
		}
		this.isLoading = true;

		if (this.vendorForm.valid) {
			const formValues = this.vendorForm.getRawValue();

			let payload = InventoryMasterSupplierManagementVendorPayload.mapFromFormModel(
				formValues as InventoryMasterSupplierManagementVendorFormModel,
				this.isEditMode
			);
			payload = InventoryMasterSupplierManagementVendorPayload.mapAddressFromFormModel(
				payload,
				this.addressForm.getRawValue()
			);
			this.isDuplicateMode ? (payload.is_duplicate = 1) : "";

			this.inventoryMasterSupplierManagementWrapperServices
				.createInventoryMasterVendor(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isLoading = false))
				)
				.subscribe({
					next: res => {
						const messageKey = this.isEditMode ? "vendor_update_successfully" : "vendor_created_successfully";
						const translatedMessage = this.translocoService.translate(messageKey, {}, "inventoryMasterSupplier");
						this.utilityService.showSnackBarCloseLabel(translatedMessage);
						this.router.navigateByUrl(`inventory-master/supplier-management/vendor`);
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
					}
				});
		}
	}

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("supplier_management", {}, "inventoryMasterSupplier"),
			items: [
				{
					label: this.translocoService.selectTranslate("supplier_management", {}, "inventoryMasterSupplier"),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/vendor`
				},
				{
					label: this.translocoService.selectTranslate("vendor", {}, "inventoryMasterSupplier"),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/vendor`
				}
			]
		});
	}
}
