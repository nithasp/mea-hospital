import { Observable } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, Input, Output, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { AddressFormComponent } from "@shared/components/feature/address-block/address-form/address-form.component";
import { AddressFormModalComponent } from "@shared/components/feature/address-block/address-form-modal/address-form-modal.component";
import { MODAL_WIDTH } from "@shared/constants/utility";
import { AddressEntityEnum } from "@shared/enums/address-entity.enum";
import { AddressFormModel } from "@shared/models/forms/address.form";
import { AddressViewModel } from "@shared/models/view/address.view";
import { ClinicViewModel } from "@shared/models/view/clinic.view";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { HospitalViewModel } from "@shared/models/view/hospital.view";

@Component({
	selector: "app-address-block",
	templateUrl: "./address-block.component.html",
	styleUrls: ["./address-block.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class AddressBlockComponent extends BaseComponent implements AfterViewInit {
	@Input() isEditMode = false;
	@Input() showAddressType = true;
	@Input() entityId: string | null = null;
	@Input() entityName: string | undefined = "";
	@Input() addressEntity: AddressEntityEnum;
	@Input() isLoading = false;
	@Input() isDeleting = false;
	@Input() setFirstValueDefault = false;
	@Input() isSetDefaultValue = false;
	@Input() showPrimaryOption = false;
	@Input() savedAddresses?: AddressViewModel[] = [];
	@Input() patchAddressData?: AddressViewModel = {} as AddressViewModel;
	@Input() saveAddressFn: (
		addressFormData: AddressFormModel
	) => Observable<HospitalViewModel | ClinicViewModel | CompanyViewModel>;
	@Input() showAddMoreOption = true;
	@Output() addressUpdatedLocally = new EventEmitter<AddressViewModel[]>();

	@Output() dataUpdated = new EventEmitter<HospitalViewModel | ClinicViewModel | CompanyViewModel>();
	@Output() deleteAddress = new EventEmitter<string>();

	@ViewChild(AddressFormComponent) addressFormComponent: AddressFormComponent;

	constructor(private matDialog: MatDialog, private cdRef: ChangeDetectorRef) {
		super();
	}

	ngAfterViewInit() {
		this.setDefaultAddress();
	}

	editClickHandler(data: { index: number | null; address: AddressViewModel | AddressFormModel | null }) {
		this.openAddressModal(true, data.index, data.address as AddressViewModel);
	}

	deleteClickHandler(data: { index: number | null; address: AddressViewModel | AddressFormModel | null }) {
		this.deleteAddress.emit(data.address?.id as string);
	}

	openAddressModal(isEditMode: boolean, index: number | null = null, address: AddressViewModel | null = null) {
		const dialogRef = this.matDialog
			.open(AddressFormModalComponent, {
				autoFocus: false,
				data: {
					isEditMode,
					id: this.entityId,
					name: this.entityName,
					addressEntity: this.addressEntity,
					selectedAddress: address,
					savedAddresses: this.savedAddresses,
					saveAddressFn: this.saveAddressFn
				},
				width: MODAL_WIDTH
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (data: CompanyViewModel | HospitalViewModel | ClinicViewModel) => {
					if (data) {
						this.dataUpdated.emit(data);
					}
				}
			});
	}

	addressUpdated(addresses: AddressViewModel[]) {
		this.addressUpdatedLocally.emit(addresses as AddressViewModel[]);
	}

	private setDefaultAddress() {
		if (!this.isEditMode && Array.isArray(this.savedAddresses) && this.addressFormComponent) {
			this.addressFormComponent.locallyAddedAddresses.push(
				...this.savedAddresses.map(address => AddressFormModel.mapFromViewModel(address))
			);
			this.cdRef.detectChanges();
		}
	}
}
