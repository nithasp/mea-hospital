import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit } from "@angular/core";
import { FormGroup, ReactiveFormsModule } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TranslocoModule, TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import {
	IIpdWorkListReturnMedicationForm,
	IpdWorkListReturnMedicationForm
} from "@shared/models/forms/ipd-work-list-return-medication.form";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { IpdWorkListReturnMedicationHttpService } from "@shared/services/local-services/http/ipd-work-list-return-medication-http.service";
import { IpdPatientWorkListReturnMedicationWrapperService } from "@shared/services/local-services/wrapper/ipd-worklist-return-medication-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { IconComponent } from "@ui/icon/icon.component";
import { finalize } from "rxjs";
import { ReturnMedicineDialogInput } from "./return-medicince-dialog-input";
import {
	IpdWorkListReturnMedicationCreatePayload,
	IpdWorkListReturnMedicationUpdatePayload
} from "@shared/models/payload/ipd-work-list-return-medication.payload";

@Component({
	selector: "app-return-medicine-dialog",
	templateUrl: "./return-medicine-dialog.component.html",
	styleUrls: ["./return-medicine-dialog.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		ReactiveFormsModule,
		DialogComponent,
		InputTextareaComponent,
		ButtonComponent,
		IconComponent,
		FlagComponent,
		InputTextComponent,
		InputTextareaComponent,
		IsEmptyPipe
	],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "ipd" },
		IpdPatientWorkListReturnMedicationWrapperService,
		IpdWorkListReturnMedicationHttpService
	],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReturnMedicineDialogComponent extends BaseComponent implements OnInit {
	protected isLoading: boolean = false;
	protected returnMedicationForm: FormGroup<IIpdWorkListReturnMedicationForm> = new FormGroup(
		new IpdWorkListReturnMedicationForm()
	);

	constructor(
		private _matDialogRef: MatDialogRef<ReturnMedicineDialogComponent, boolean | undefined>,
		private _ipdPatientWorkListReturnMedicationWrapperService: IpdPatientWorkListReturnMedicationWrapperService,
		private _utilityService: UtilityService,
		private _cdr: ChangeDetectorRef,
		private _translocoService: TranslocoService,
		@Inject(MAT_DIALOG_DATA) private _data: ReturnMedicineDialogInput
	) {
		super();

		this.returnMedicationForm = new FormGroup(IpdWorkListReturnMedicationForm.mapFromReturnMedicineDialogInput(_data));
	}

	ngOnInit() {}

	protected submit(): void {
		if (this.returnMedicationForm.invalid) {
			this.returnMedicationForm.markAllAsTouched();
			return;
		}

		const payload: IpdWorkListReturnMedicationCreatePayload | IpdWorkListReturnMedicationUpdatePayload = this._data.id
			? IpdWorkListReturnMedicationUpdatePayload.mapFromFormModel(this.returnMedicationForm.value, this._data.type)
			: IpdWorkListReturnMedicationCreatePayload.mapFromFormModel(
					this.returnMedicationForm.value,
					this._data.orderNo,
					this._data.type
			  );
		const obs$ = this._data.id
			? this._ipdPatientWorkListReturnMedicationWrapperService.updateReturnMedicine(payload, this._data.id)
			: this._ipdPatientWorkListReturnMedicationWrapperService.createReturnMedicine(
					payload as IpdWorkListReturnMedicationCreatePayload
			  );

		this.isLoading = true;

		obs$
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe({
				next: res => {
					const message = this._translocoService.translate(
						this._data.id ? "orders_returned_successfully" : "orders_returned_update_successfully",
						{},
						"ipd"
					);
					this._utilityService.showSnackBarCloseLabel(message);
					this.onClose(true);
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	protected onClose(value?: boolean): void {
		this._matDialogRef.close(value);
	}
}
