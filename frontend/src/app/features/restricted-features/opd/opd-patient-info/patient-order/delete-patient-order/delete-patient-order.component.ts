import { Component, EventEmitter, Input, Output } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PatientOrderCancelPayload } from "@shared/models/payload/patient-order-cancel.payload";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { filter, finalize, Observable, switchMap, tap } from "rxjs";
import { ConfirmCancelOrderDialogComponent } from "../../../../../../shared/components/feature/confirm-cancel-order-dialog/confirm-cancel-order-dialog.component";
import { DEFAULT_DIALOG_WIDTH } from "@shared/constants/utility";
import { PatientOrderStateService } from "@shared/services/local-services/state/patient-order-state.service";
import { MedicalOrderTypeEnum } from "@shared/enums/medical-order-type.enum";

@Component({
	selector: "app-delete-patient-order",
	templateUrl: "./delete-patient-order.component.html",
	styleUrls: ["./delete-patient-order.component.scss"]
})
export class DeletePatientOrderComponent extends BaseComponent {
	@Input({ required: true }) mode: "add" | "edit";
	@Input({ required: true }) module: string;
	@Input({ required: true }) orderItemId: number;
	@Input() medicalPackageType: MedicalOrderTypeEnum;
	@Input() medicalPackageItemId: number;
  @Input() stationUuid: string;
  @Input() InventoryItemInfoId: number;

	@Output() deleteTriggered = new EventEmitter<void>();

	public isDeleting: boolean = false;

	constructor(
		private patientOrderWrapperService: PatientOrderWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private _matDialog: MatDialog,
		private _patientOrderStateService: PatientOrderStateService
	) {
		super();
	}

	public deleteRow() {
		if (this.mode == "edit" || this.orderItemId) {
			this._confirmCancel()
				.pipe(
					tap(() => {
						this.isDeleting = true;
					}),
					switchMap(res => {
						const payload: PatientOrderCancelPayload = new PatientOrderCancelPayload(
							this.module as any,
							this.orderItemId,
							res,
							this.medicalPackageType,
							this.medicalPackageItemId,
              this.stationUuid,
              this.InventoryItemInfoId
						);
						return this.patientOrderWrapperService.deletePatientOrderItem(payload);
					}),
					finalize(() => (this.isDeleting = false)),
					this.pickFirstOrUntil()
				)
				.subscribe({
					next: () => {
						const successMessage = this.translocoService.translate("item_cancelled_successfully", {}, "opd");
						// this.deleteTriggered.emit();
						this.utilityService.showSnackBarCloseLabel(successMessage);
						this._patientOrderStateService.fetch();
					},
					error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
				});
		} else {
			this.isDeleting = false;
			this.deleteTriggered.emit();
		}
	}

	private _confirmCancel(): Observable<string> {
		return this._matDialog
			.open<ConfirmCancelOrderDialogComponent, void, string | undefined>(ConfirmCancelOrderDialogComponent, {
				autoFocus: false,
				width: DEFAULT_DIALOG_WIDTH
			})
			.afterClosed()
			.pipe(filter(Boolean));
	}
}
