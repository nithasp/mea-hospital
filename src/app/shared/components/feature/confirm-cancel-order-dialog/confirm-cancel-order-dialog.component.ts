import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, OnInit } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { ButtonComponent } from "@ui/button/button.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	selector: "app-confirm-cancel-order-dialog",
	templateUrl: "./confirm-cancel-order-dialog.component.html",
	styleUrls: ["./confirm-cancel-order-dialog.component.scss"],
	standalone: true,
	imports: [CommonModule, TranslocoModule, DialogComponent, InputTextareaComponent, ButtonComponent, IconComponent],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ConfirmCancelOrderDialogComponent implements OnInit {
	protected reasonControl: FormControl<string | null> = new FormControl(null, Validators.required);

	constructor(private _matDialogRef: MatDialogRef<ConfirmCancelOrderDialogComponent>) {}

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
