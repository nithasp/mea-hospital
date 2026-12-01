import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, OnInit } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { MatDialogModule, MatDialogRef } from "@angular/material/dialog";
import { TranslocoModule } from "@jsverse/transloco";
import { ButtonComponent } from "@ui/button/button.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";

@Component({
	selector: "app-admit-request-cancel-dialog",
	templateUrl: "./admit-request-cancel-dialog.component.html",
	styleUrls: ["./admit-request-cancel-dialog.component.scss"],
	imports: [CommonModule, DialogComponent, ButtonComponent, InputTextareaComponent, MatDialogModule, TranslocoModule],
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdmitRequestCancelDialogComponent implements OnInit {
	protected reasonControl: FormControl<string | null> = new FormControl(null, Validators.required);

	constructor(private _matDialogRef: MatDialogRef<AdmitRequestCancelDialogComponent, string>) {}

	ngOnInit() {}

	protected submit(): void {
		this.reasonControl.markAllAsTouched();

		if (this.reasonControl.invalid) {
			return;
		}

		this._matDialogRef.close(this.reasonControl.value ?? "");
	}
}
