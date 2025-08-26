import { avatarInitials } from '@shared/functions/utility.functions';
import { Component, Inject } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ORReviewsViewModel } from "@shared/models/view/or-reviews.view";

@Component({
	selector: "app-cancel-or-request",
	templateUrl: "./cancel-or-request.component.html",
	styleUrls: ["./cancel-or-request.component.scss"],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "operation" }]
})
export class CancelOrRequestComponent extends BaseComponent {
  public cancelNoteControl: FormControl<string | null> = new FormControl(null, [Validators.required]);

	constructor(
		private matDialogRef: MatDialogRef<CancelOrRequestComponent>,
		@Inject(MAT_DIALOG_DATA) public data: { orRequestData: ORReviewsViewModel }
	) {
    super();
  }

	public confirmCancel() {
    if(this.cancelNoteControl.invalid) {
      this.cancelNoteControl.markAsTouched();
      return;
    }

    this.matDialogRef.close(this.cancelNoteControl.value);
  }

  public getInitials(name: string) {
    return avatarInitials(name);
  }
}
