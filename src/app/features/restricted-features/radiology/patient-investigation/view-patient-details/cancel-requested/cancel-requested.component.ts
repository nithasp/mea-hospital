import { Component, ElementRef, Inject, Input, OnInit, ViewChild } from "@angular/core";
import { AbstractControl, FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { RadiologyAllHttpService } from "@shared/services/local-services/http/radiology-all-http.service";

@Component({
	selector: "app-cancel-requested",
	templateUrl: "./cancel-requested.component.html",
	styleUrls: ["./cancel-requested.component.scss"]
})
export class CancelRequestedComponent extends BaseComponent  implements OnInit {
	@ViewChild("imageElement") imageElement: ElementRef;
	@Input() control: AbstractControl | null = null;
	CancelForm!: FormGroup;
	viewreason: boolean;
	cancel_reason: string;

	constructor(
		@Inject(MAT_DIALOG_DATA) public data: any,
		private fb: FormBuilder,
		private RadiologyService: RadiologyAllHttpService,
		public dialogRef: MatDialogRef<CancelRequestedComponent>,
		private utilityService: UtilityService
	) {
    super()
		this.data = data;
		this.viewreason = data.viewreason;
		this.cancel_reason = data.cancel_reason;
		// console.log("checked data", this.data);
	}

	ngOnInit(): void {
		this.CancelForm = this.fb.group({
			reason: [""]
		});
	}

	onSubmit() {
		const value = this.CancelForm.value;
		const reason = value.reason;

		const examinationId = this.data.examinationId;
		const itemId = this.data.procedureId;

		this.RadiologyService.cancelOrder(examinationId, itemId, reason).pipe(this.pickFirstOrUntil()).subscribe({
			next:response => {
				console.log("Successfully canceled order", response);
				const message = "Successfully canceled order";
				this.utilityService.showSnackBarCloseLabel(message);
				this.closeDialog();
			},
			error:error => {
				console.log("Failed to cancel order", error);
				this.utilityService.showSnackBarCloseLabel(error);
			}
  });
	}

	closeDialog() {
		this.dialogRef.close("reload");
	}
}
