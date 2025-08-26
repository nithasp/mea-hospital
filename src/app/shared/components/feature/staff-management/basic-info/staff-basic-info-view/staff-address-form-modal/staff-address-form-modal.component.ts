import { finalize } from "rxjs/operators";

import { Component, Inject, ViewChild } from "@angular/core";
import { FormBuilder } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { AddressFormComponent } from "@shared/components/feature/address-block/address-form/address-form.component";
import { AddressEntityEnum } from "@shared/enums/address-entity.enum";
import { AddressFormModel } from "@shared/models/forms/address.form";
import { StaffPayload } from "@shared/models/payload/staff.payload";
import { AddressViewModel } from "@shared/models/view/address.view";
import { StaffBasicInfoViewModel } from "@shared/models/view/staff.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";

@Component({
	selector: "app-staff-address-form-modal",
	templateUrl: "./staff-address-form-modal.component.html",
	styleUrls: ["./staff-address-form-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class StaffAddressFormModalComponent extends BaseComponent {
	@ViewChild(AddressFormComponent) addressFormComponent?: AddressFormComponent;

	isSubmitting = false;
	addressEntityEnum = AddressEntityEnum;
	protected readonly AddressEntityEnum = AddressEntityEnum;

	constructor(
		private fb: FormBuilder,
		private staffWrapperService: StaffWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private formService: FormService,
		private matDialogRef: MatDialogRef<StaffAddressFormModalComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditMode: boolean;
			addressData: AddressViewModel;
			staffData: StaffBasicInfoViewModel;
			organizationId: string;
		}
	) {
		super();
	}

	updateAddressDetails() {
		this.addressFormComponent?.addressFormGroup.markAllAsTouched();
		if (
			this.addressFormComponent?.addressFormGroup.invalid ||
			this.formService.compareValues(this.addressFormComponent?.addressFormGroup.value, this.matDialogRef)
		) {
			return;
		}
		this.isSubmitting = true;
		const payload = StaffPayload.mapFromViewModel(this.data.staffData);
		payload.mapAddresses([this.addressFormComponent?.addressFormGroup.value as AddressFormModel], []);
		this.staffWrapperService
			.addStaff(this.data.organizationId, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: response => {
					const message = this.translocoService.translate("Staff address details updated successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
