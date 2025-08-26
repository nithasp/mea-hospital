import { HttpErrorResponse } from "@angular/common/http";
import { Component, Inject } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { BillingDataWrapperService } from "@shared/services/local-services/wrapper/billing-data-wrapper.service";

@Component({
	selector: "app-outstanding-dialog",
	templateUrl: "./outstanding-dialog.component.html",
	styleUrls: ["./outstanding-dialog.component.scss"]
})
export class OutstandingDialogComponent extends BaseComponent {
	public descMaxChar = TEXT_AREA_MAX_CHARS;
	public reasonControl = new FormControl("", Validators.required);

	constructor(
		private matDialogRef: MatDialogRef<OutstandingDialogComponent>,
		private _bilingDataWrapperService: BillingDataWrapperService,
		private _opdRequestStateService: OPDRequestStateService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			bill_id: number;
			remaining_amount: number;
			visit_id: number;
		},
		private utilityService: UtilityService,
		private translocoService: TranslocoService
	) {
		super();
	}

	public onClose(isAddedSuccessfully: boolean = false) {
		this.matDialogRef.close(isAddedSuccessfully);
	}

	public addBillToOutstanding() {
		if (this.reasonControl.invalid) {
			return;
		}
		const paymentArea = this._opdRequestStateService.currentStationName ?? "";
		const payload = {
			bill_id: this.data.bill_id,
			reason: this.reasonControl.value ?? "",
			payment_area: paymentArea
		};
		this._bilingDataWrapperService
			.addOutStandingBilling(this.data.visit_id, payload)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate("bill_added_outstanding_successfully", {}, "billing");
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this._opdRequestStateService.setRecallOutstanding(!this._opdRequestStateService.getRecallOutstanding);
					this.onClose(true);
				},
				error: (error: HttpErrorResponse) => {
					this.utilityService.displayErrorSnackbar(error);
				}
			});
	}
}
