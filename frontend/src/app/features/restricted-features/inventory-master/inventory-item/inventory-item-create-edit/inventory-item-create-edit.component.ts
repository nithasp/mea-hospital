import { finalize } from "rxjs";

import { AfterViewInit, Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { TAB_LOAD_DELAY } from "@shared/constants/utility";
import {
	InventoryMasterInventoryItemForm,
	InventoryMasterInventoryItemFormModel
} from "@shared/models/forms/inventory-master-inventory-item.form";
import { InventoryMasterInventoryItemPayload } from "@shared/models/payload/inventory-master-inventory-item.payload";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { InventoryMasterInventoryItemStateService } from "@shared/services/local-services/state/inventory-master-inventory-item-state-service.service";
import { InventoryMasterInventoryItemWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service";
import { InventoryMasterInventoryItemViewModel } from "@shared/models/view/inventory-master-inventory-item.view";

@Component({
	selector: "app-inventory-item-create-edit",
	templateUrl: "./inventory-item-create-edit.component.html",
	styleUrls: ["./inventory-item-create-edit.component.scss"]
})
export class InventoryItemCreateEditComponent extends BaseComponent implements OnInit, AfterViewInit {
	public isEdit: boolean;
	public isView: boolean;
	public itemType: any;
	public inventoryItemsForm: FormGroup<InventoryMasterInventoryItemForm>;
	public isLoading: boolean = true;
	public isSubmitting: boolean;
	public itemDetails: InventoryMasterInventoryItemViewModel = new InventoryMasterInventoryItemViewModel();

	constructor(
		public router: Router,
		public route: ActivatedRoute,
		private inventoryMasterInventoryItemStateService: InventoryMasterInventoryItemStateService,
		private inventoryMasterInventoryItemWrapperServices: InventoryMasterInventoryItemWrapperServices,
		private breadcrumbV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private fb: FormBuilder,
		private utilityService: UtilityService,
		private formService: FormService
	) {
		super();
		this.formService = new FormService(this.translocoService, this.utilityService);
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
		}, TAB_LOAD_DELAY);
	}

	ngOnInit() {
		this.isView = this.route.snapshot.data["isView"];
		this.isEdit = this.route.snapshot.data["isEdit"];
		this.itemType = this.route.snapshot.url[1].path;
		this.inventoryMasterInventoryItemStateService.setInventoryItemType(this.itemType);
		this.inventoryMasterInventoryItemStateService.setInventoryItemMode(
			this.isEdit ? "edit" : this.isView ? "view" : null
		);

		this.inventoryItemsForm = this.fb.group<InventoryMasterInventoryItemForm>(new InventoryMasterInventoryItemForm());
		this.isEdit || this.isView ? this.getItemsDetails() : (this.isLoading = false);
	}

	getItemsDetails() {
		const itemIDs = this.route.snapshot.params["id"];
		this.inventoryMasterInventoryItemStateService.setInventoryItemId(itemIDs);
		this.isLoading = true;

		this.inventoryMasterInventoryItemWrapperServices
			.getInventoryMasterItemByIds(Number(itemIDs))
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.itemDetails = response;
					const mappedData = InventoryMasterInventoryItemFormModel.mapFromViewModel(response);
					this.inventoryItemsForm.patchValue(mappedData);
					this.formService.setInitialFormValue(mappedData);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	onSubmit() {
		this.inventoryItemsForm.markAllAsTouched();
		this.markControlAsTouchedAndValidate("item_status");

		if (this.inventoryItemsForm.invalid) {
			this.utilityService.scrollToError();
			return;
		}

		const formsVal = this.inventoryItemsForm.getRawValue();
		const payload = InventoryMasterInventoryItemPayload.mapFromFormModel(formsVal);

		const action$ = this.isEdit
			? this.inventoryMasterInventoryItemWrapperServices.updateInventoryItemDetail(payload)
			: this.inventoryMasterInventoryItemWrapperServices.createNewInventoryItem(payload);

		action$
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					const msgKey = this.isEdit ? "inventory_item_update_successfully" : "inventory_item_create_successfully";
					const successMessage = this.translocoService.translate(msgKey, {}, "inventoryMasterInventoryItem")
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.routeToBack();
				},
				error: err => {
					const errorMessage = err?.error?.data || "An unexpected error occurred";
					this.utilityService.displayErrorSnackbarWithMessage(errorMessage);
				}
			});
	}

	routeToBack() {
		this.router.navigateByUrl(
			`/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterInventoryItems}/list/${this.itemType}`
		);
	}

	private setBreadcrumbV2() {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("inventory_item", {}, "inventoryMasterInventoryItem"),
			items: [
				{
					label: this.translocoService.selectTranslate("all_inventory_type", {}, "inventoryMasterInventoryItem"),
					url: `/inventory-master/inventory-items/list/all`
				},
				{
					label: this.translocoService.selectTranslate("create", {}, "inventoryMasterInventoryItem"),
					url: `/inventory-master/inventory-items/create/${this.itemType}/item`
				}
			]
		});
	}

	private markControlAsTouchedAndValidate(controlName: string) {
		const control = this.inventoryItemsForm.get(controlName);
		if (control) {
			control.markAsTouched();
			control.updateValueAndValidity({ onlySelf: true });
		}
	}
}
