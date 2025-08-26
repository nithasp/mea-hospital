import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { ButtonComponent } from "@ui/button/button.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IConfirmPaymentDialogInput } from "./confirm-payment-dialog-input";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { FormControl, Validators } from "@angular/forms";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { finalize } from "rxjs";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";

@Component({
	selector: "app-confirm-payment-dialog",
	templateUrl: "./confirm-payment-dialog.component.html",
	styleUrls: ["./confirm-payment-dialog.component.scss"],
	standalone: true,
	imports: [CommonModule, TranslocoModule, DialogComponent, ButtonComponent, SelectComponent, PricePipe],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "billing" }],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ConfirmPaymentDialogComponent implements OnInit {
	protected paymentByControl: FormControl<number | null> = new FormControl(null, Validators.required);
	protected paymentByApi = (filters: ICommonFilters, search: string) => {
		return this._sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.PAYMENT_METHOD }).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};

	constructor(
		@Inject(MAT_DIALOG_DATA) protected data: IConfirmPaymentDialogInput,
		private _matDialogRef: MatDialogRef<ConfirmPaymentDialogComponent>,
		private _sharedWrapperService: SharedWrapperService,
		private _cdr: ChangeDetectorRef
	) {}

	ngOnInit() {}

	protected confirm(): void {
		this.onClose(this.paymentByControl.value!);
	}

	protected onClose(value: number | undefined = undefined) {
		this._matDialogRef.close(value);
	}
}
