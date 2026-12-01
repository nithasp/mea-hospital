import { CommonModule } from "@angular/common";
import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from "@angular/material/dialog";
import { Router } from "@angular/router";
import { TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterSupplierManagementWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-supplier-management-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { ContactPersonComponent } from "../contact-person/contact-person.component";

import { DuplicateFormsTransferService } from "./duplicate-forms-service";

interface IDuplicateVendorForm {
	type: FormControl<string | null>;
	ids: FormControl<number | null>;
	id: FormControl<string | null>;
	name: FormControl<string | null>;
	supplier_type?: FormControl<string | null>;
	supplier_type_id?: FormControl<string | null>;
}
export class DuplicateVendorForm implements IDuplicateVendorForm {
	type = new FormControl<string | null>(null);
	ids = new FormControl<number | null>(null);
	id = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	name = new FormControl<string | null>(null);
	supplier_type = new FormControl<string | null>(null);
	supplier_type_id = new FormControl<string | null>(null);
}

@Component({
	selector: "app-duplicate-popup",
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		DialogComponent,
		ButtonComponent,
		IconComponent,
		SelectComponent,
		ReactiveFormsModule,
		FormsModule,
		InputRadioComponent,
		InputTextComponent,
		MatDialogModule
	],
	templateUrl: "./duplicate-popup.component.html",
	styleUrl: "./duplicate-popup.component.scss"
})
export class DuplicatePopupComponent extends BaseComponent implements OnInit {
	public duplicateForm: FormGroup<DuplicateVendorForm>;
	public supplierType: IRadio[] = [
		{
			value: "vendor",
			label$: this.translocoService.selectTranslate("vendor", {}, "inventoryMasterSupplier"),
			status: "info"
		},
		{
			value: "supplier",
			label$: this.translocoService.selectTranslate("supplier", {}, "inventoryMasterSupplier"),
			status: "info"
		}
	];

	public isLoading: boolean;

	public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		company_status: 1
	};

	public supplierTypeOptions: Array<AutoCompleteOption<any>> = [];

	constructor(
		private translocoService: TranslocoService,
		private matDialogRef: MatDialogRef<ContactPersonComponent>,
		private utilityService: UtilityService,
		private sharedWrapperService: SharedWrapperService,
		private inventoryMasterSupplierManagementWrapperServices: InventoryMasterSupplierManagementWrapperServices,

		private fb: FormBuilder,
		@Inject(MAT_DIALOG_DATA)
		public data: { data: any },
		private autocompleteService: AutocompleteService,
		private router: Router,
		private dataTransferService: DuplicateFormsTransferService
	) {
		super();
	}

	private getEnumData() {
		let filters: any = {
			enum_type: EnumTypesApiEnum.SUPPLIER_TYPE
		};

		this.sharedWrapperService
			.getEnumType(filters)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.supplierTypeOptions = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	ngOnInit(): void {
		this.getEnumData();
		this.duplicateForm = this.fb.group<DuplicateVendorForm>(new DuplicateVendorForm());
		const hasVendorId = "vendor_id" in this.data;
		this.supplierType = this.supplierType.map(type => this.updateSupplierType(type, hasVendorId));
		const defaultType = this.supplierType.find(type => type.checked)?.value;
		this.duplicateForm.controls.type.setValue(defaultType);

		if (this.data && "id" in this.data) {
			this.duplicateForm.controls.ids.setValue(this.data.id as number);
		}
		let patchData: any = this.data;
		const COPY = "_Copy";
		const COPYIDS = "_C";
		if (patchData.vendor_id || patchData.vendor_name) {
			this.duplicateForm.controls.name.setValue(patchData?.vendor_name + COPY);
			this.duplicateForm.controls.id.setValue(patchData?.vendor_id + COPYIDS);
			this.duplicateForm.updateValueAndValidity();
		} else if (patchData.supplier_id || patchData.supplier_name) {
			this.duplicateForm.controls.name.setValue(patchData?.supplier_name + COPY);
			this.duplicateForm.controls.id.setValue(patchData?.supplier_id + COPYIDS);
			this.duplicateForm.controls.supplier_type_id.setValue(patchData?.supplier_type?.id);
			this.duplicateForm.controls.supplier_type.setValue(patchData?.supplier_type?.name);
			this.duplicateForm.updateValueAndValidity();
		}
	}

	private updateSupplierType(type: IRadio, hasVendorId: boolean): IRadio {
		const checkVendor = hasVendorId && type.value === "vendor";
		const checkSupplier = !hasVendorId && type.value === "supplier";

		return {
			...type,
			checked: checkVendor || checkSupplier,
			isDisabled: !checkVendor && !checkSupplier
		};
	}

	supplierSelectionChanges(data: any) {
		this.duplicateForm.controls.supplier_type_id.setValue(data.id);
		this.duplicateForm.controls.supplier_type.setValue(data.value);
	}

	onDuplicate() {
		this.isLoading = true;
		if (!this.duplicateForm.valid) {
			this.duplicateForm.markAllAsTouched();
			this.utilityService.scrollToError();
			return;
		}

		const duplicate = this.duplicateForm.getRawValue();

		this.isLoading = false;
		this.matDialogRef.close();

		this.dataTransferService.setData(duplicate);
		if (duplicate.type === "vendor") {
			this.router.navigateByUrl(
				`/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/vendor/duplicate/${duplicate.ids}`
			);
		} else {
			const supplier_type = duplicate.supplier_type?.replace("/", "-")?.toLocaleLowerCase();
			this.router.navigateByUrl(
				`/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier/${supplier_type}/duplicate/${duplicate.ids}`
			);
		}
	}
}
