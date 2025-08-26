import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, OnInit } from "@angular/core";
import { MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { ButtonComponent } from "@ui/button/button.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	selector: "app-reconcile-prepared-bill-dialog",
	templateUrl: "./reconcile-prepared-bill-dialog.component.html",
	styleUrls: ["./reconcile-prepared-bill-dialog.component.scss"],
	standalone: true,
	imports: [CommonModule, TranslocoModule, DialogComponent, ButtonComponent, IconComponent],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "billing" }],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReconcilePreparedBillDialogComponent implements OnInit {
	constructor(private _matDialogRef: MatDialogRef<ReconcilePreparedBillDialogComponent, boolean | undefined>) {}

	ngOnInit() {}

	protected onClose(value?: boolean): void {
		this._matDialogRef.close(value);
	}
}
