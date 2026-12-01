import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, Inject, OnInit } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { TranslocoModule, TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ButtonComponent } from "@ui/button/button.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";

@Component({
	selector: "app-check-duplicate-appointment-dialog",
	templateUrl: "./check-duplicate-appointment-dialog.component.html",
	styleUrls: ["./check-duplicate-appointment-dialog.component.scss"],
	standalone: true,
	imports: [CommonModule, TranslocoModule, ReactiveFormsModule, DialogComponent, ButtonComponent, IsEmptyPipe],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "appointmentManagement" }],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class CheckDuplicateAppointmentDialogComponent implements OnInit {
	constructor(
		private _matDialogRef: MatDialogRef<CheckDuplicateAppointmentDialogComponent>,
		@Inject(MAT_DIALOG_DATA) protected data: ICheckDuplicateAppointmentDialogInput
	) {}

	ngOnInit() {}

	protected onClose(): void {
		this._matDialogRef.close();
	}
}

export interface ICheckDuplicateAppointmentDialogInput {
  appointmentId: number;
	startDate: string;
	startTime: string;
	endTime: string;
	hospitalName: string;
	departmentName: string;
	stationName: string | null | undefined;
  doctorName: string | null | undefined;
}
