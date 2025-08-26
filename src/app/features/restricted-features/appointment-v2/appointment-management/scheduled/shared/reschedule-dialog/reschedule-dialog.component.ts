import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, Inject, OnInit } from "@angular/core";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { TranslocoModule, TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AppointmentManagementHttpService } from "@shared/services/local-services/http/appointment-management-http.service";
import { AppointmentManagementWrapperService } from "@shared/services/local-services/wrapper/appointment-management-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";

@Component({
	selector: "app-reschedule-dialog",
	templateUrl: "./reschedule-dialog.component.html",
	styleUrls: ["./reschedule-dialog.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		ReactiveFormsModule,
		DialogComponent,
		InputTextareaComponent,
		ButtonComponent
	],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "appointmentManagement" },
		AppointmentManagementWrapperService,
		AppointmentManagementHttpService
	],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class RescheduleDialogComponent extends BaseComponent implements OnInit {
	protected reasonControl: FormControl<string | null> = new FormControl(null, Validators.required);

	private readonly _appointmentId: number;

	constructor(
		private _matDialogRef: MatDialogRef<RescheduleDialogComponent, string>,
		private _appointmentManagementWrapperService: AppointmentManagementWrapperService,
		private _utilityService: UtilityService,
		@Inject(MAT_DIALOG_DATA) data: number
	) {
		super();

		this._appointmentId = data;
	}

	ngOnInit() {}

	protected onClose(value?: any): void {
		this._matDialogRef.close(value);
	}

	protected submit(): void {
		if (this.reasonControl.invalid) {
			return;
		}

		this.onClose(this.reasonControl.value);
	}
}
