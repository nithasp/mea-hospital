
import { Component, Inject } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PrintModalComponent } from "@shared/components/feature/print-modal/print-modal.component";
import { MODAL_WIDTH_SM } from "@shared/constants/utility";
import { LanguageValueEnum } from "@shared/enums/translation-language.enum";
import { cancelPayload } from "@shared/models/interfaces/http/Ideposit";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { BillingDataWrapperService } from "@shared/services/local-services/wrapper/billing-data-wrapper.service";
import { finalize } from "rxjs";

@Component({
	selector: "app-cancel-deposit",
	templateUrl: "./cancel-deposit.component.html",
	styleUrls: ["./cancel-deposit.component.scss"]
})
export class CancelDepositComponent extends BaseComponent {
	isDeleting: boolean = false;
	reasonControl = new FormControl("", Validators.required);

	constructor(
		private matDialogRef: MatDialogRef<CancelDepositComponent>,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
    private _bilingDataWrapperService: BillingDataWrapperService,
		private dialog: MatDialog,
		@Inject(MAT_DIALOG_DATA)
		public data: { statusId: number; status: string; referenceNumber: string }
	) {
		super();
	}

	onClose(isConfirmationClose: boolean = false) {
		this.matDialogRef.close(isConfirmationClose);
	}

	cancelDeposit() {
		if (this.reasonControl.invalid) return;

		this.isDeleting = true;
		const payload: cancelPayload = {
			id: this.data.statusId,
			status: this.data.status,
			cancel_reason: this.reasonControl.value ?? ""
		};

		this._bilingDataWrapperService
			.cancelDeposit(payload)
			.pipe(finalize(() => (this.isDeleting = false)))
			.subscribe({
				next: response => {
					const msg = this.translocoService.translate("top_up_canceled_successfully", {}, "billing");
					this.utilityService.showSnackBarCloseLabel(msg);
					this.onClose(true);
					this.openCancelReceipt();
				},
				error: (err: { error: { data: string | undefined } }) => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	public openCancelReceipt() {
		this.dialog.open(PrintModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.printCanceledReceipt,
				showPrintLang: true,
				title: "Deposit refund slip Print",
				filters: {
					id: this.data.statusId
				}
			}
		});
	}

	public printCanceledReceipt = (filters: { id: number; lang?: string; th_lang?: boolean }) => {
		filters.lang = filters.th_lang ? LanguageValueEnum.THAI : LanguageValueEnum.ENGLISH;
		delete filters.th_lang;
		return this._bilingDataWrapperService.getCancelReceipt(filters);
	};
}
