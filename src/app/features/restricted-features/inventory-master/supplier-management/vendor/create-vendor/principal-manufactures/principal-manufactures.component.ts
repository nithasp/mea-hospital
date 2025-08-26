import { ChangeDetectorRef, Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { SupplierTypeEnum } from "@shared/enums/inventory-master.enum";
import {
	InventoryMasterSupplierManagementVendorForm,
	ManufacturerForm,
	PrincipalForm
} from "@shared/models/forms/inventory-master-supplier-management-vendor.form";
import { IInventoryMasterSupplierFilters } from "@shared/models/interfaces/filters/IInventoryMasterSupplierFilters";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterSupplierManagementWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-supplier-management-wrapper.service";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-principal-manufactures",
	templateUrl: "./principal-manufactures.component.html",
	styleUrls: ["./principal-manufactures.component.scss"]
})
export class PrincipalManufacturesComponent extends BaseComponent implements OnInit {
	@Input() vendorForm: FormGroup<InventoryMasterSupplierManagementVendorForm>;
	@Input() viewMode: boolean;
	@Input() viewData: any;

	public supplierOptions: AutoCompleteOption<any>[] = [];
	public supplierNameOptions: AutoCompleteOption<any>[] = [];
	public supplierContactPersonsOptions: AutoCompleteOption<any>[] = [];
	public supplierTypeEnum = SupplierTypeEnum;
	private pageConfig: IInventoryMasterSupplierFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		company_status: 1,
		supplier_type: []
	};

	@ViewChild("principal") principalSelect: SelectComponent;
	@ViewChild("manufacturer") manufacturerSelect: SelectComponent;
	public supplierTypeIds: { [key in SupplierTypeEnum]?: number } = {};

	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private fb: FormBuilder,
		private sharedWrapperService: SharedWrapperService,
		private inventoryMasterSupplierManagementWrapperServices: InventoryMasterSupplierManagementWrapperServices,
		private cdf: ChangeDetectorRef,
		private utilityService: UtilityService
	) {
		super();
	}

	public getEnumData() {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.SUPPLIER_TYPE })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: supplierTypes => {
					this.mapEnumToId(supplierTypes);
				}
			});
	}

	private mapEnumToId(supplierTypes: AutoCompleteOption<any>[]): void {
		supplierTypes.forEach(type => {
			const stringValue = String(type.value);
			const enumKey = Object.values(SupplierTypeEnum).find(value => value === stringValue);
			if (enumKey) {
				this.supplierTypeIds[enumKey as SupplierTypeEnum] = type.id;
			}
		});
	}

	ngOnInit(): void {
		this.getEnumData();
		this.initForm();
		if (!this.viewMode) {
			this.addPrincipal();
			this.addManufacture();
		}
	}

	private initForm(): void {
		this.vendorForm.addControl("principal", new FormArray<FormGroup<PrincipalForm>>([]));
		this.vendorForm.addControl("manufacturer", new FormArray<FormGroup<ManufacturerForm>>([]));

		if (this.viewData?.vendor_principal?.length > 0) {
			this.viewData.vendor_principal.forEach((principal: any, index: number) => {
				this.principals.push(this.createPrincipal(principal));

				if (principal.principal_contact_person && principal.principal_contact_person.length > 0) {
					this.getContactPersonListByVendor(principal.principal_id?.id, index, "principal", false);
					const principalContacts = principal.principal_contact_person.filter((value: any) =>
						this.supplierContactPersonsOptions.some(option => option.id === value)
					);
					const principalFormGroup = this.principals.at(index) as FormGroup<PrincipalForm>;
					principalFormGroup.controls.principal_contact_person_id.patchValue(principalContacts[0]?.id || null);
				}
			});
		}

		if (this.viewData?.vendor_manufacturer?.length > 0) {
			this.viewData.vendor_manufacturer.forEach((manufacturer: any, index: number) => {
				this.manufactures.push(this.createManufature(manufacturer));

				if (manufacturer.manufacturer_contact_person && manufacturer.manufacturer_contact_person.length > 0) {
					this.getContactPersonListByVendor(manufacturer.manufacturer_id?.id, index, "manufacturer", false);
					const principalContacts = manufacturer.manufacturer_contact_person.filter((value: any) =>
						this.supplierContactPersonsOptions.some(option => option.id === value)
					);
					const principalFormGroup = this.manufactures.at(index) as FormGroup<ManufacturerForm>;
					principalFormGroup.controls.manufacturer_contact_person_id.patchValue(principalContacts[0]?.id || null);
				}
			});
		}
	}

	get principals(): FormArray<FormGroup<PrincipalForm>> {
		return this.vendorForm.get("principal") as FormArray<FormGroup<PrincipalForm>>;
	}

	get manufactures(): FormArray<FormGroup<ManufacturerForm>> {
		return this.vendorForm.get("manufacturer") as FormArray<FormGroup<ManufacturerForm>>;
	}

	addPrincipal(): void {
		this.principals.push(this.createPrincipal());
	}

	addManufacture(): void {
		this.manufactures.push(this.createManufature());
	}

	private createPrincipal(data: any = null): FormGroup {
		return this.fb.group({
			id: new FormControl(data && data.id !== undefined ? data.id : null),
			principal_id: new FormControl(data ? data.principal_id?.id : null),
			principal_name: new FormControl(data ? data.principal_name : null),
			principal_name_id: new FormControl(data ? data.principal_id?.id : null),
			principal_contact_person_id: new FormControl(data ? data.principal_contact_person?.id : null)
		});
	}

	private createManufature(data: any = null): FormGroup {
		return this.fb.group({
			id: new FormControl(data && data.id !== undefined ? data.id : null),
			manufacturer_id: new FormControl(data ? data.manufacturer_id?.id : null),
			manufacturer_name: new FormControl(data ? data.manufacturer_name : null),
			manufacturer_name_id: new FormControl(data ? data.manufacturer_id?.id : null),
			manufacturer_contact_person_id: new FormControl(data ? data.manufacturer_contact_person?.id : null)
		});
	}

	removePrincipal(index: number, principal: any): void {
		this.principals.removeAt(index);
		this.clearRelatedFields(index, "principal");

		if (principal && principal.value.id) {
			this.deletePrincipalManefactureByIds(principal.value.id, "Principal");
		}
		this.cdf.detectChanges();
	}

	removeManufacture(index: number, manufacture: any): void {
		this.manufactures.removeAt(index);
		this.clearRelatedFields(index, "manufacturer");

		if (manufacture && manufacture.value.id) {
			this.deletePrincipalManefactureByIds(manufacture.value.id, "Manufacture");
		}
		this.cdf.detectChanges();
	}

	selectionChanges(data: AutoCompleteOption<any>, type: "principal" | "manufacturer", index: number): void {
		if (data && data.data) {
			this.updateEntityControls(data, index, type);
			this.checkForDuplicateValues(type, index, data);
			this.getContactPersonListByVendor(data.data.id, index, type, true);
		} else {
			this.clearRelatedFields(index, type);
		}
	}

	private updateEntityControls(data: AutoCompleteOption<any>, index: number, type: "principal" | "manufacturer"): void {
		const group = type === "principal" ? this.principals.at(index) : this.manufactures.at(index);
		const currentId = group.controls.id.value;

		if (data) {
			group.patchValue({
				id: currentId ? currentId : null,
				[type + "_id"]: data?.id,
				[type + "_name"]: data?.value,
				[type + "_name_id"]: data?.id,
				[type + "_contact_person_id"]: null
			});
		} else {
			this.clearRelatedFields(index, type);
		}
	}

	private checkForDuplicateValues(
		type: "principal" | "manufacturer",
		index: number,
		data: AutoCompleteOption<any>
	): void {
		const formArray = type === "principal" ? this.principals : this.manufactures;
		const fieldKey: string = type === "principal" ? "principal_id" : "manufacturer_id";

		const newVal = data?.id;

		const isDuplicate = formArray.controls.some((row: FormGroup, i: number) => {
			const control = row.get(fieldKey);
			return i !== index && control?.value === newVal;
		});

		const fieldGroup = formArray.at(index) as FormGroup;
		const fieldControl = fieldGroup.get(fieldKey);

		if (fieldControl) {
			if (isDuplicate) {
				fieldControl.setValidators(Validators.required);
				fieldControl.setErrors({ custom: true });
			} else {
				fieldControl.setErrors({ custom: false });
				fieldControl.updateValueAndValidity();
				formArray.updateValueAndValidity();
			}
			fieldControl.updateValueAndValidity();
			formArray.updateValueAndValidity();
		}

		formArray.updateValueAndValidity();
	}

	private clearRelatedFields(index: number, type: "principal" | "manufacturer"): void {
		const group = type === "principal" ? this.principals.at(index) : this.manufactures.at(index);
		group.patchValue({
			id: null,
			[type + "_id"]: null,
			[type + "_name"]: null,
			[type + "_name_id"]: null,
			[type + "_contact_person_id"]: null
		});
	}

	private getContactPersonListByVendor(
		Id: number,
		index: number,
		type: "principal" | "manufacturer",
		isEdit?: boolean
	): void {
		if (Id) {
			const filter = { supplier_id: Id };
			this.inventoryMasterSupplierManagementWrapperServices
				.getContactPersonList(filter)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						this.supplierContactPersonsOptions = response.content.map(
							(res: { id: any; person_name: any }) =>
								({
									id: res.id,
									value: res.person_name,
									data: res
								} as AutoCompleteOption<any>)
						);
						if (isEdit) {
							this.handlePinnedContact(index, type);
						}
					},
					error: err => {
						console.error("Failed to fetch contact person list:", err);
					}
				});
		}
	}

	private handlePinnedContact(index: number, type: "principal" | "manufacturer"): void {
		const pinnedContact = this.supplierContactPersonsOptions.find(pin => pin.data.is_pinned === 1);
		if (pinnedContact) {
			const group = type === "principal" ? this.principals.at(index) : this.manufactures.at(index);
			group.patchValue({
				[type + "_contact_person_id"]: pinnedContact.id
			});
		}
	}

	public principleListApiById = (pageConfig: IInventoryMasterSupplierFilters) => {
		let supplierTypes = [
			this.supplierTypeIds[SupplierTypeEnum.PRINCIPAL],
			this.supplierTypeIds[SupplierTypeEnum.PRINCIPAL_MANUFACTURER]
		].filter(id => id !== undefined) as number[];
		pageConfig.supplier_type = supplierTypes;
    pageConfig.company_status = 1;

		return this.inventoryMasterSupplierManagementWrapperServices.getSupplierListAutoCompeleteOptionsById(pageConfig);
	};

	public principleListApiByName = (pageConfig: IInventoryMasterSupplierFilters) => {
		let supplierTypes = [
			this.supplierTypeIds[SupplierTypeEnum.PRINCIPAL],
			this.supplierTypeIds[SupplierTypeEnum.PRINCIPAL_MANUFACTURER]
		].filter(id => id !== undefined) as number[];
		pageConfig.supplier_type = supplierTypes;
    pageConfig.company_status = 1;

		return this.inventoryMasterSupplierManagementWrapperServices.getSupplierListAutoCompeleteOptionsByName(pageConfig);
	};

	public manufactureListApiByIds = (pageConfig: IInventoryMasterSupplierFilters) => {
		let supplierTypes = [
			this.supplierTypeIds[SupplierTypeEnum.MANUFACTURER],
			this.supplierTypeIds[SupplierTypeEnum.PRINCIPAL_MANUFACTURER]
		].filter(id => id !== undefined) as number[];
		pageConfig.supplier_type = supplierTypes;
    pageConfig.company_status = 1;

		return this.inventoryMasterSupplierManagementWrapperServices.getSupplierListAutoCompeleteOptionsById(pageConfig);
	};

	public manufactureListApiByName = (pageConfig: IInventoryMasterSupplierFilters) => {
		let supplierTypes = [
			this.supplierTypeIds[SupplierTypeEnum.MANUFACTURER],
			this.supplierTypeIds[SupplierTypeEnum.PRINCIPAL_MANUFACTURER]
		].filter(id => id !== undefined) as number[];
		pageConfig.supplier_type = supplierTypes;
    pageConfig.company_status = 1;

		return this.inventoryMasterSupplierManagementWrapperServices.getSupplierListAutoCompeleteOptionsByName(pageConfig);
	};

	getManufacturesControl(index: number, field: string): FormControl {
		return this.manufactures.at(index).get(field) as FormControl;
	}

	getPrincipalsControl(index: number, field: string): FormControl {
		return this.principals.at(index).get(field) as FormControl;
	}

	public trackByFunction(index: any, item: { id: any }) {
		return item.id;
	}

	public deletePrincipalManefactureByIds(id: any, type: string) {
		this.inventoryMasterSupplierManagementWrapperServices
			.deletePrincipalManefactureByIds(id, type)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response) {
						this.utilityService.showSnackBarCloseLabel(response.toString());
					}
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
}
