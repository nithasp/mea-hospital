import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormControl, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";

@Component({
	selector: "app-check-history-reason-required-wrapper",
	templateUrl: "./check-history-reason-required-wrapper.component.html",
	styleUrls: ["./check-history-reason-required-wrapper.component.scss"]
})
export class CheckHistoryReasonRequiredWrapperComponent implements OnInit {
	public reasonFormControl: FormControl<string | null>;

	constructor(
		private fb: FormBuilder,
		private matDialogRef: MatDialogRef<CheckHistoryReasonRequiredWrapperComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: { title: string }
	) {}

	ngOnInit(): void {
		this.reasonFormControl = this.fb.control(null, {
			validators: [Validators.required],
			nonNullable: true
		});
	}

	public saveReason() {
		this.reasonFormControl.markAsTouched();

		if (this.reasonFormControl.invalid) return;

		this.matDialogRef.close(this.reasonFormControl.value);
	}
}
