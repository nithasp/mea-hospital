import { Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";

import { RequisitionWrapperService } from "../../core/services/wrapper/requisition-wrapper.service";

@Component({
	selector: "app-check-device-available-modal",
	templateUrl: "./check-device-available-modal.component.html",
	styleUrls: ["./check-device-available-modal.component.scss"]
})
export class CheckDeviceAvailableModalComponent extends BaseComponent implements OnInit {
	employeeName = this.data.employeeName;
	deviceName = this.data.deviceName;
	deviceLast = this.data.deviceLast;
	deviceNext = this.data.deviceNext;
	constructor(
		private requisitionWrapperService: RequisitionWrapperService,
		private matDialogRef: MatDialogRef<CheckDeviceAvailableModalComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			employeeName: string;
			deviceName: string;
			deviceLast: string;
			deviceNext: string;
		}
	) {
		super();
	}
	ngOnInit() {
		console.log("CheckDeviceAvailableModalComponent ngOnInit >>>");
		// if (this.data.employeeCode) {
		// 	this.requisitionWrapperService.checkRequisitionRight(this.data.employeeCode).subscribe({
		// 		next: response => {
		// 			this.rightWithdrawnData = response;
		// 			this.balanceAmountNow = response.right_now - response.withdrawn_fund_now;
		// 			this.balanceAmountOld = response.right_old - response.withdrawn_fund_old;
		// 		}
		// 	});
		// }
	}

	handleConfirmContinue() {
		// if (this.rightWithdrawnData) {
		// 	this.matDialogRef.close({ data: this.rightWithdrawnData });
		// }
	}
}
