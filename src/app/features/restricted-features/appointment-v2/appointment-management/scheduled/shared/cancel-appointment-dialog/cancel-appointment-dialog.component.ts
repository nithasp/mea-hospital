import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit } from "@angular/core";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AppointmentManagementHttpService } from "@shared/services/local-services/http/appointment-management-http.service";
import { AppointmentManagementWrapperService } from "@shared/services/local-services/wrapper/appointment-management-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { finalize } from "rxjs";

@Component({
	selector: "app-cancel-appointment-dialog",
	templateUrl: "./cancel-appointment-dialog.component.html",
	styleUrls: ["./cancel-appointment-dialog.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		ReactiveFormsModule,
		DialogComponent,
		InputTextareaComponent,
		ButtonComponent,
		IconComponent
	],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "appointmentManagement" },
		AppointmentManagementWrapperService,
		AppointmentManagementHttpService
	],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class CancelAppointmentDialogComponent extends BaseComponent implements OnInit {
	protected reasonControl: FormControl<string | null> = new FormControl(null, Validators.required);
	protected isLoading: boolean = false;

	private readonly _appointmentId: number;

	constructor(
		private _matDialogRef: MatDialogRef<CancelAppointmentDialogComponent>,
		private _appointmentManagementWrapperService: AppointmentManagementWrapperService,
		private _utilityService: UtilityService,
		private _cdr: ChangeDetectorRef,
		@Inject(MAT_DIALOG_DATA) data: number
	) {
		super();

		this._appointmentId = data;
	}

	// eslint-disable-next-line @angular-eslint/no-empty-lifecycle-method
	ngOnInit() {}

	protected onClose(value?: any): void {
		this._matDialogRef.close(value);
	}

	protected submit(): void {
		this.reasonControl.markAllAsTouched();

		if (this.reasonControl.invalid) {
			return;
		}

		this.isLoading = true;

		this._appointmentManagementWrapperService
			.cancelAppointment(this._appointmentId, {
				note: this.reasonControl.value!
			})
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe({
				next: response => {
					this.onClose(response);
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
}
