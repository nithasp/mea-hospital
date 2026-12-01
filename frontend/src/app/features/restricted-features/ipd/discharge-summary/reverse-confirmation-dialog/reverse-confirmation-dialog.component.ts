import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, OnInit } from "@angular/core";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { ButtonComponent } from "@ui/button/button.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	selector: "app-reverse-confirmation-dialog",
	templateUrl: "./reverse-confirmation-dialog.component.html",
	styleUrls: ["./reverse-confirmation-dialog.component.scss"],
	standalone: true,
	imports: [CommonModule, TranslocoModule, DialogComponent, InputTextareaComponent, ButtonComponent, IconComponent],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ipd" }],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReverseConfirmationDialogComponent {
	protected reasonControl: FormControl<string | null> = new FormControl(null, Validators.required);

	constructor(private _matDialogRef: MatDialogRef<ReverseConfirmationDialogComponent>) {}

	protected onClose(value?: string): void {
		this._matDialogRef.close(value);
	}

	protected submit(): void {
		this.reasonControl.markAllAsTouched();

		if (this.reasonControl.invalid) {
			return;
		}

		this.onClose(this.reasonControl.value!);
	}
}
