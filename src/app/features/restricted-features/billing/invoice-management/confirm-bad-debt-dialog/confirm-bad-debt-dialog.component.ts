import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, OnInit } from "@angular/core";
import { MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { ButtonComponent } from "@ui/button/button.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { FormControl, Validators } from "@angular/forms";
import { IconComponent } from "@ui/icon/icon.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";

@Component({
	selector: "app-confirm-bad-debt-dialog",
	templateUrl: "./confirm-bad-debt-dialog.component.html",
	styleUrls: ["./confirm-bad-debt-dialog.component.scss"],
	standalone: true,
	imports: [CommonModule, TranslocoModule, DialogComponent, InputTextareaComponent, ButtonComponent, IconComponent],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "billing" }],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ConfirmBadDebtDialogComponent implements OnInit {
	protected reasonControl: FormControl<string | null> = new FormControl(null, Validators.required);

	constructor(private _matDialogRef: MatDialogRef<ConfirmBadDebtDialogComponent>) {}

	ngOnInit() {}

	protected onClose(value?: string): void {
		this._matDialogRef.close(value);
	}

	protected confirm(): void {
		this.reasonControl.markAllAsTouched();

		if (this.reasonControl.invalid) {
			return;
		}

		this.onClose(this.reasonControl.value!);
	}
}
