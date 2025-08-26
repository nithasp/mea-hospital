import { Component, ElementRef, EventEmitter, Inject, Input, OnInit, Output, ViewChild } from "@angular/core";
import { AbstractControl, FormBuilder, FormGroup, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";

@Component({
	selector: "app-cancal-procedure-item",
	templateUrl: "./cancal-procedure-item.component.html",
	styleUrls: ["./cancal-procedure-item.component.scss"]
})
export class CancalProcedureItemComponent extends BaseComponent implements OnInit {
	@ViewChild("imageElement") imageElement: ElementRef;
	@Input() control: AbstractControl | null = null;
  @Output() onCancelComplete: EventEmitter<void> = new EventEmitter<void>();
	CancelForm!: FormGroup;
	viewreason: boolean;
	cancel_reason: string;

	constructor(
		@Inject(MAT_DIALOG_DATA) public data: any,
		private fb: FormBuilder,
		private patientOrderService: PatientOrderWrapperService,
		private utilityService: UtilityService,
		public dialogRef: MatDialogRef<CancalProcedureItemComponent>
	) {
    super()
		this.data = data;
		this.viewreason = data.viewreason;
		this.cancel_reason = data.cancel_reason;
		// console.log("checked data", this.data);
	}

	ngOnInit(): void {
		this.CancelForm = this.fb.group({
			reason: ["", Validators.required]
		});
	}

	onSubmit() {
		if (this.CancelForm.invalid) {
			return;
		}

		const value = this.CancelForm.value;
		const payload = {
			item_id: this.data.item_id,
			cancel_reason: value.reason
		};

		this.patientOrderService.cancelItemByIds(payload).pipe(this.pickFirstOrUntil()).subscribe({
			next:response => {
				console.log("Successfully canceled order", response);
				const message = "Successfully canceled order";
        this.onCancelComplete.emit(); 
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
