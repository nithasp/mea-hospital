import { finalize } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_NOTES_TEXT_AREA } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import { LabBloodDisposeForm, LabBloodDisposeFormModal } from "@shared/models/forms/lab-blood-dispose.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { LabBloodDisposePayload } from "@shared/models/payload/lab-blood-dispose.payload";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { LabBloodStockWrapperService } from "@shared/services/local-services/wrapper/lab-blood-stock-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-blood-dispose",
	templateUrl: "./blood-dispose.component.html",
	styleUrls: ["./blood-dispose.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "labBloodBank" }]
})
export class BloodDisposeComponent extends BaseComponent implements OnInit {
	public bloodDisposeForm: FormGroup<LabBloodDisposeForm>;
	public isLoading = false;
	public reasonOptions: Array<AutoCompleteOption<any>>;
	public noteMaxChar = DEFAULT_NOTES_TEXT_AREA;
	public todayDate = getCurrentDateTime();
	public currentUser: AppUserViewModel;

	constructor(
		private fb: FormBuilder,
		private translocoService: TranslocoService,
		private matDialogRef: MatDialogRef<BloodDisposeComponent>,
		private utilityService: UtilityService,
		private bloodStockWrapperService: LabBloodStockWrapperService,
		private sharedWrapperService: SharedWrapperService,
		private authenticationService: AuthenticationService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			id: number;
			type: string;
		}
	) {
		super();
	}

	ngOnInit(): void {
		this.getEnumData();
		this.initializeForm();
		this.getCurrentUser();
	}

	public getEnumData() {
		const bloodDisposedReason: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.BLOOD_DISPOSED_STATUS };

		this.sharedWrapperService
			.getEnumType(bloodDisposedReason)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.reasonOptions = response ?? [];
				}
			});
	}

	public getCurrentUser() {
		this.authenticationService.currentUser$.pipe(this.pickUntil()).subscribe({
			next: userData => {
				this.currentUser = userData;
			}
		});
	}

	public initializeForm() {
		this.bloodDisposeForm = this.fb.group<LabBloodDisposeForm>(new LabBloodDisposeForm());
		const timeHrs = new Date().getHours() < 10 ? `0${new Date().getHours()}` : new Date().getHours();
		const timeMins = new Date().getMinutes() < 10 ? `0${new Date().getMinutes()}` : new Date().getMinutes();

		this.bloodDisposeForm.controls.id.setValue(this.data.id);
		this.bloodDisposeForm.controls.disposed_date.setValue(this.todayDate);
		this.bloodDisposeForm.controls.disposed_time.setValue(`${timeHrs}:${timeMins}`);
	}

	public disposeBloodStock() {
		this.bloodDisposeForm.markAllAsTouched();
		if (this.bloodDisposeForm.invalid) {
			return;
		}
		this.isLoading = true;
		let payload = LabBloodDisposePayload.mapFromFormModel(
			this.bloodDisposeForm.getRawValue() as LabBloodDisposeFormModal
		);
		payload = removeEmptyOrNullFromObject(payload);
		const type = this.data.type;
		this.bloodStockWrapperService
			.disposeBloodStock(type, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const successMessage = this.translocoService.translate(
						"blood_stock_disposed_successfully",
						{},
						"labBloodBank"
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public onClose() {
		this.matDialogRef.close(false);
	}
}
