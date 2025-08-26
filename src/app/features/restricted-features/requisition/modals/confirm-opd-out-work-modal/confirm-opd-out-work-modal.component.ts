import { Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";

import { numberToCurrency } from "../../../../../shared/functions/utility.functions";
import { RequisitionWrapperService } from "../../core/services/wrapper/requisition-wrapper.service";
import { RightWithdrawnViewModel } from "../../core/views/right-withdrawn.view";

@Component({
	selector: "app-confirm-opd-out-work-modal",
	templateUrl: "./confirm-opd-out-work-modal.component.html",
	styleUrls: ["./confirm-opd-out-work-modal.component.scss"]
})
export class ConfirmOpdOutWorkModalComponent extends BaseComponent implements OnInit {
	rightWithdrawnData: RightWithdrawnViewModel;
	balanceAmountNow: number;
	balanceAmountOld: number;
	numberToCurrency = numberToCurrency;
	constructor(
		private requisitionWrapperService: RequisitionWrapperService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			employeeCode: string;
		},
		private matDialogRef: MatDialogRef<ConfirmOpdOutWorkModalComponent>
	) {
		super();
	}
	ngOnInit() {
		if (this.data.employeeCode) {
			this.requisitionWrapperService.checkRequisitionRight(this.data.employeeCode).subscribe({
				next: response => {
					this.rightWithdrawnData = response;
					this.balanceAmountNow = response.right_now - response.withdrawn_fund_now;
					this.balanceAmountOld = response.right_old - response.withdrawn_fund_old;
				}
			});
		}
	}

	handleConfirmContinue() {
		if (this.rightWithdrawnData) {
			this.matDialogRef.close({ data: this.rightWithdrawnData });
		}
	}
}
