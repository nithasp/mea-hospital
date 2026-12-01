import { finalize } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_NOTES_TEXT_AREA } from "@shared/constants/utility";
import { LabBloodBankStatusEnum } from "@shared/enums/lab-blood-bank.enum";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { LabBloodReturnForm, LabBloodReturnFormModal } from "@shared/models/forms/lab-blood-return-.form";
import { LabBloodReturnPayload } from "@shared/models/payload/lab-blood-return.payload";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { LabBloodDispatchedWrapperService } from "@shared/services/local-services/wrapper/lab-blood-dispatched-wrapper.service";

@Component({
	selector: "app-return-blood",
	templateUrl: "./return-blood.component.html",
	styleUrls: ["./return-blood.component.scss"]
})
export class ReturnBloodComponent extends BaseComponent implements OnInit {
	public bloodReturnForm: FormGroup<LabBloodReturnForm>;
	public isLoading = false;
	public noteMaxChar = DEFAULT_NOTES_TEXT_AREA;
	public todayDate = getCurrentDateTime();
	public bloodBankStatusEnum = LabBloodBankStatusEnum;

	constructor(
		private fb: FormBuilder,
		private formService: FormService,
		private translocoService: TranslocoService,
		private matDialogRef: MatDialogRef<ReturnBloodComponent>,
		private utilityService: UtilityService,
		private bloodDispatchedWrapperService: LabBloodDispatchedWrapperService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			id: number;
		}
	) {
		super();
	}

	ngOnInit(): void {
		this.initializeForm();
	}

	public initializeForm() {
		this.bloodReturnForm = this.fb.group<LabBloodReturnForm>(new LabBloodReturnForm());
		this.bloodReturnForm.controls.return_date.setValue(this.todayDate);
	}

	public returnBloodStock() {
		this.bloodReturnForm.markAllAsTouched();
		if (this.bloodReturnForm.invalid) {
			return;
		}
		this.isLoading = true;
		let payload = LabBloodReturnPayload.mapFromFormModel(this.bloodReturnForm.getRawValue() as LabBloodReturnFormModal);
		this.bloodDispatchedWrapperService
			.returnDispatchedBloodStock(this.data.id, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const successMessage = this.translocoService.translate(
						"blood_stock_returned_successfully",
						{},
						"labBloodBank"
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public openDisposePanel() {
		this.matDialogRef.close("OPEN_DISPOSE");
	}
}
