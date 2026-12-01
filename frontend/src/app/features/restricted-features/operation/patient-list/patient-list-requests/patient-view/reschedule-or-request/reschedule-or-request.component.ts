import { Component, Inject } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { formatLocalDateTime, formatTime, getCurrentDateTime, parseDate } from "@shared/functions/date.functions";
import { ORReviewsViewModel } from "@shared/models/view/or-reviews.view";

@Component({
	selector: "app-reschedule-or-request",
	templateUrl: "./reschedule-or-request.component.html",
	styleUrls: ["./reschedule-or-request.component.scss"]
})
export class RescheduleOrRequestComponent extends BaseComponent {
	public rescheduleNoteControl: FormControl<string | null> = new FormControl(null, [Validators.required]);
	public rescheduleDateControl: FormControl<string | null> = new FormControl(null, [Validators.required]);
	public rescheduleTimeControl: FormControl<string | null> = new FormControl(null, [Validators.required]);
  public todayDate = getCurrentDateTime();

	constructor(
		private matDialogRef: MatDialogRef<RescheduleOrRequestComponent>,
		@Inject(MAT_DIALOG_DATA) public data: { orRequestData: ORReviewsViewModel }
	) {
		super();
	}

	public initializeControls() {
		if (this.data?.orRequestData?.preferred_date)
			this.rescheduleDateControl.setValue(parseDate(this.data?.orRequestData?.preferred_date, "DD-MM-YYYY", "YYYY-MM-DD"));
		if (this.data?.orRequestData?.preferred_time)
			this.rescheduleTimeControl.setValue(this.data?.orRequestData?.preferred_time);
	}

	public confirmReschedule() {
		if (this.rescheduleNoteControl.invalid) {
			this.rescheduleNoteControl.markAsTouched();
			return;
		}

		this.matDialogRef.close({ 
      reschedule_note: this.rescheduleNoteControl.value,
      reschedule_to_date: formatLocalDateTime(this.rescheduleDateControl.value ?? this.data?.orRequestData?.preferred_date, "DD-MM-YYYY"),
      reschedule_to_time: formatTime(this.rescheduleTimeControl.value ?? this.data?.orRequestData?.preferred_time)
    });
	}
}
