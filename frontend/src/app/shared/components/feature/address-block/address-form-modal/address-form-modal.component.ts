import { Observable } from "rxjs";
import { finalize } from "rxjs/operators";

import { Component, Inject, ViewChild } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { AddressFormComponent } from "@shared/components/feature/address-block/address-form/address-form.component";
import { AddressEntityEnum } from "@shared/enums/address-entity.enum";
import { AddressFormModel } from "@shared/models/forms/address.form";
import { AddressViewModel } from "@shared/models/view/address.view";
import { ClinicViewModel } from "@shared/models/view/clinic.view";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { HospitalViewModel } from "@shared/models/view/hospital.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

@Component({
	selector: "app-address-form-modal",
	templateUrl: "./address-form-modal.component.html",
	styleUrls: ["./address-form-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class AddressFormModalComponent extends BaseComponent {
	@ViewChild(AddressFormComponent) addressFormComponent?: AddressFormComponent;

	isSaving = false;

	constructor(
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private matDialogRef: MatDialogRef<AddressFormModalComponent>,
		private formService: FormService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditMode: boolean;
			id: string;
			name: string;
			addressEntity: AddressEntityEnum;
			selectedAddress: AddressViewModel;
			savedAddresses: AddressViewModel[];
			saveAddressFn: (
				addressFormData: AddressFormModel
			) => Observable<HospitalViewModel | ClinicViewModel | CompanyViewModel>;
		}
	) {
		super();
	}

	saveAddress() {
		this.addressFormComponent?.addressFormGroup?.markAllAsTouched();
		if (this.addressFormComponent?.addressFormGroup?.invalid) {
			return;
		}
		if (
			this.data.isEditMode &&
			this.formService.compareValues(this.addressFormComponent?.addressFormGroup.value, this.matDialogRef)
		) {
			return;
		}
		this.isSaving = true;
		const formData = this.addressFormComponent?.addressFormGroup.value as AddressFormModel;
		this.data
			.saveAddressFn(formData)
			.pipe(
				finalize(() => (this.isSaving = false)),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: response => {
					const message = this.data.isEditMode
						? this.translocoService.translate("Address updated successfully", {}, "shared")
						: this.translocoService.translate("Address added successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
