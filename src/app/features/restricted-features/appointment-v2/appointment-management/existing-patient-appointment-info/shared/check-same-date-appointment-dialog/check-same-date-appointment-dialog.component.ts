import { CommonModule, TitleCasePipe } from "@angular/common";
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { TranslocoModule, TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PatientAppointmentStatusEnum } from "@shared/enums/patient-appointment.enum";
import { getCurrentLocalDateTime } from "@shared/functions";
import { AppointmentManagementViewModel } from "@shared/models/view/appointment-management.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AppointmentManagementHttpService } from "@shared/services/local-services/http/appointment-management-http.service";
import { AppointmentManagementWrapperService } from "@shared/services/local-services/wrapper/appointment-management-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { finalize } from "rxjs";

@Component({
	selector: "app-check-same-date-appointment-dialog",
	templateUrl: "./check-same-date-appointment-dialog.component.html",
	styleUrls: ["./check-same-date-appointment-dialog.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		ReactiveFormsModule,
		DialogComponent,
		ButtonComponent,
		TableBaseComponent,
		ChipComponent,
		TitleCasePipe,
		IconComponent
	],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "appointmentManagement" },
		AppointmentManagementWrapperService,
		AppointmentManagementHttpService
	],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class CheckSameDateAppointmentDialogComponent extends BaseComponent implements OnInit {
	protected isLoading: boolean = false;

	protected readonly StatusEnum = StatusEnum;
	protected readonly PatientAppointmentStatusEnum = PatientAppointmentStatusEnum;
	protected readonly statusColor: Map<string, StatusEnum> = new Map(
		Object.entries({
			[PatientAppointmentStatusEnum.SCHEDULED]: StatusEnum.primary,
			[PatientAppointmentStatusEnum.RESCHEDULED]: StatusEnum.danger
		})
	);

	constructor(
		private _appointmentManagementWrapperService: AppointmentManagementWrapperService,
		private _matDialogRef: MatDialogRef<CheckSameDateAppointmentDialogComponent>,
		private _cdr: ChangeDetectorRef,
		private _translocoService: TranslocoService,
		private _utilityService: UtilityService,
		@Inject(MAT_DIALOG_DATA) protected data: ICheckSameDateAppointmentDialogInput
	) {
		super();
	}

	ngOnInit() {}

	protected onClose(value?: boolean): void {
		this._matDialogRef.close(value);
	}

	protected onConfirmAppointment(data: AppointmentManagementViewModel): void {
		if (data.isConfirmed) {
			return;
		}

		this.isLoading = true;

		this._appointmentManagementWrapperService
			.confirmAppointment(data.id)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe({
				next: res => {
					data.isConfirmed = 1;
					data.confirmedDateTime = getCurrentLocalDateTime("DD-MM-YYYY, hh:mm");

					const message = this._translocoService.translate(
						"appointment_update_successfully",
						{},
						"appointmentManagement"
					);
					this._utilityService.showSnackBarCloseLabel(message);
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
}

export interface ICheckSameDateAppointmentDialogInput {
	appointmentList: Array<AppointmentManagementViewModel>;
	appointmentDate: string;
}
