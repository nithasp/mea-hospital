import { Component, ElementRef, Inject, Input, OnInit, ViewChild } from "@angular/core";
import { AbstractControl, FormBuilder, FormGroup, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { NutritionMealWrapperService } from "@shared/services/local-services/wrapper/nutrition-meal-wrapper.service";

@Component({
	selector: "app-cancel-requested",
	templateUrl: "./cancel-requested.component.html",
	styleUrls: ["./cancel-requested.component.scss"]
})
export class CancelRequestedComponent extends BaseComponent implements OnInit {
	@ViewChild("imageElement") imageElement: ElementRef;
	@Input() control: AbstractControl | null = null;
	CancelForm!: FormGroup;
	viewreason: boolean;
	cancelReason: string;

	constructor(
		@Inject(MAT_DIALOG_DATA) public data: any,
		private fb: FormBuilder,
		public dialogRef: MatDialogRef<CancelRequestedComponent>,
		private wrapperService: NutritionMealWrapperService,
		private translocoService: TranslocoService,
		private router: Router,
		private utilityService: UtilityService
	) {
		super();
	}

	ngOnInit(): void {
		this.viewreason = this.data.viewreason;
		this.cancelReason = this.data.cancelReason;
		this.CancelForm = this.fb.group({
      reason: ["", [Validators.required]] 
		});
	}

	onSubmit() {
    if (this.CancelForm.invalid) {
			return; 
		}
		const value = this.CancelForm.value;
		const id = this.data.id;
		const orderId = this.data.orderId;

		const payload = {
			integration_ids: [id],
			reason: value.reason
		};
		this.wrapperService
			.cancelNutritionMeal(payload)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					const confirmedMessage = this.translocoService.translate("Cancelled Success", {}, "nutritionMeal");
					this.utilityService.showSnackBarCloseLabel(confirmedMessage);
					this.CancelForm.controls["reason"].setValue(null);
					this.dialogRef.close("reload");
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	closeDialog() {
		this.dialogRef.close("reload");
	}
}
