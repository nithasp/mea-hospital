import { finalize } from "rxjs";

import { AfterViewInit, Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { SupplierTypeEnum } from "@shared/enums/inventory-master.enum";
import { AddressV2Form } from "@shared/models/forms/addressv2.form";
import {
	InventoryMasterSupplierForm,
	InventoryMasterSupplierFormModel
} from "@shared/models/forms/inventory-master-supplier.form";
import { InventoryMasterSupplierPayload } from "@shared/models/payload/inventory-master-supplier.payload";
import { AddressV2ViewModal } from "@shared/models/view/addressV2.view";
import { InventoryMasterSupplierViewModel } from "@shared/models/view/inventory-master-supplier.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterSupplierManagementWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-supplier-management-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { DuplicateFormsTransferService } from "../../shared/duplicate-popup/duplicate-forms-service";

@Component({
	selector: "app-create-supplier",
	templateUrl: "./create-supplier.component.html",
	styleUrls: ["./create-supplier.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterSupplier" }]
})
export class CreateSupplierComponent extends BaseComponent implements OnInit, AfterViewInit {
	public supplierType: string;
	public supplierForm: FormGroup<InventoryMasterSupplierForm>;
	public addressForm: FormGroup<AddressV2Form>;
	public supplierDetails: InventoryMasterSupplierViewModel = new InventoryMasterSupplierViewModel();
	public supplierAddressData: AddressV2ViewModal = new AddressV2ViewModal();
	public isLoading: boolean = true;
	public isSubmitting: boolean = false;
	public isEnumLoading: boolean;
	public isEditMode: boolean = false;
	public isDuplicateMode: boolean = false;
	public isViewMode: boolean = false;
	public supplierTypeOptions: Array<AutoCompleteOption<any>> = [];
	public supplierTypeEnum = SupplierTypeEnum;

	constructor(
		private router: Router,
		public activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private supplierManagementWrapperServices: InventoryMasterSupplierManagementWrapperServices,
		private sharedWrapperService: SharedWrapperService,
		private breadcrumbV2: BreadcrumbV2Helper,
		private formService: FormService,
		private fb: FormBuilder,
		private dataTransferService: DuplicateFormsTransferService
	) {
		super();
		this.formService = new FormService(this.translocoService, this.utilityService);
	}

	ngOnInit(): void {
		this.supplierType = this.activatedRoute.snapshot.params["supplierType"];
		this.isEditMode = this.router.url.includes("edit") && this.activatedRoute.snapshot.params["supplierID"];
		this.isDuplicateMode = this.router.url.includes("duplicate") && this.activatedRoute.snapshot.params["supplierID"];
		this.isViewMode = this.router.url.includes("view") && this.activatedRoute.snapshot.params["supplierID"];
		this.supplierForm = this.fb.group<InventoryMasterSupplierForm>(new InventoryMasterSupplierForm());
		this.addressForm = this.fb.group<AddressV2Form>(new AddressV2Form());
		this.getEnumData();
		this.isEditMode || this.isDuplicateMode ? this.getSupplierDetails() : (this.isLoading = false);
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
		}, TABLE_LOAD_DELAY);
	}

	public getEnumData() {
		this.isEnumLoading = true;
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.SUPPLIER_TYPE })
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isEnumLoading = false))
			)
			.subscribe({
				next: supplierTypes => {
					this.supplierTypeOptions = supplierTypes;

					const selectedSupplierType = this.supplierTypeOptions?.find(_x => {
						if (this.supplierType === "principal") {
							return _x.value === this.supplierTypeEnum.PRINCIPAL;
						} else if (this.supplierType === "manufacturer") {
							return _x.value === this.supplierTypeEnum.MANUFACTURER;
						} else {
							return _x.value === this.supplierTypeEnum.PRINCIPAL_MANUFACTURER;
						}
					});

					this.supplierForm.controls.supplier_type.setValue(selectedSupplierType?.id);
				}
			});
	}

	public getSupplierDetails() {
		const supplierID = this.activatedRoute.snapshot.params["supplierID"];
		if (!supplierID) return;

		this.isLoading = true;
		this.supplierManagementWrapperServices
			.getInventoryMasterSupplierByID(Number(supplierID))
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.supplierDetails = response;
					const mappedData = InventoryMasterSupplierFormModel.mapFromViewModel(response);
					this.supplierAddressData = InventoryMasterSupplierFormModel.mapAddressFromViewModel(response);
					this.supplierForm.patchValue(mappedData);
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
					this.supplierForm.controls.supplier_id.patchValue(data.id);
					this.supplierForm.controls.supplier_name.patchValue(data.name);
					this.supplierForm.controls.supplier_type.setValue(data?.supplier_type_id);
				}
			});
		this.supplierForm.controls.reference_code.reset();
		this.supplierForm.controls.company_remark.reset();
		this.supplierForm.controls.main_field.reset();
		this.supplierForm.controls.customer_id.reset();
	}

	public routeToBack(): void {
		this.router.navigateByUrl(
			`/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier/${this.supplierType}`
		);
	}

	public onSubmit(): void {
		if (this.supplierForm.invalid || this.addressForm.invalid) {
			this.supplierForm.markAllAsTouched();
			this.utilityService.scrollToError();
			return;
		}

		let payload = InventoryMasterSupplierPayload.mapFromFormModel(
			this.supplierForm.getRawValue() as InventoryMasterSupplierFormModel
		);
		payload = InventoryMasterSupplierPayload.mapAddressFromFormModel(payload, this.addressForm.getRawValue());
		this.isDuplicateMode ? (payload.is_duplicate = 1) : "";

		this.isSubmitting = true;
		this.supplierManagementWrapperServices
			.saveInventoryMasterSupplier(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: res => {
					const msg = this.isEditMode ? "supplier_updated_successfully" : "supplier_created_successfully";
					const successMessage = this.translocoService.translate(msg, {}, "inventoryMasterSupplier");
					this.router.navigateByUrl(
						`/${MAIN_MENU_ROUTES.inventoryMaster}/${
							SUB_MENU_ROUTES.inventoryMasterSupplierManagement
						}/supplier/${res.supplier_type.name?.replace("/", "-")?.toLocaleLowerCase()}/edit/${res.id}`
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
				}
			});
	}

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate(
				this.supplierType.replace("-", "_"),
				{},
				"inventoryMasterSupplier"
			),
			items: [
				{
					label: this.translocoService.selectTranslate("supplier_management", {}, "inventoryMasterSupplier"),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier`
				},
				{
					label: this.translocoService.selectTranslate("supplier", {}, "inventoryMasterSupplier"),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier`
				},
				{
					label: this.translocoService.selectTranslate(
						this.supplierType.replace("-", "_"),
						{},
						"inventoryMasterSupplier"
					),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier/${this.supplierType}`
				}
			]
		});
	}
}
