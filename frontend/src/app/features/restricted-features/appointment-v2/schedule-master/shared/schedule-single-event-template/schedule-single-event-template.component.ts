import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { MatTooltipModule } from "@angular/material/tooltip";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { DutyTypeEnum } from "@shared/enums/schedule-master.enum";
import { CommonTimePipe } from "@shared/pipes/common-time.pipe";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { OnDutyDialogComponent } from "../on-duty-dialog/on-duty-dialog.component";
import { DIALOG_WIDTH_XL } from "@shared/constants/utility";
import { BaseComponent } from "@shared/components/base/base.component";
import { MatDialog } from "@angular/material/dialog";
import { formatDateTime, getCurrentLocalDateTime, isAfter, isTimeBetween } from "@shared/functions";
import { ScheduleAppointmentViewModal } from "@shared/models/view/schedule-appointment.view";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { TranslateDataPipe } from "@shared/pipes/translate-data.pipe";

@Component({
	selector: "app-schedule-single-event-template",
	templateUrl: "./schedule-single-event-template.component.html",
	styleUrls: ["./schedule-single-event-template.component.scss"],
	standalone: true,
	imports: [CommonModule, MatTooltipModule, TranslocoModule, IconComponent, ButtonComponent, CommonTimePipe, ChipComponent, TranslateDataPipe],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "scheduleMaster" }]
})
export class ScheduleSingleEventTemplateComponent extends BaseComponent {
	@Input() scheduleData: any;
	@Input() viewMode: string;
	@Output() eventClicked: EventEmitter<any> = new EventEmitter<any>();
	@Output() onDutyClicked: EventEmitter<any> = new EventEmitter<any>();
	@Output() aptCountClicked: EventEmitter<ScheduleAppointmentViewModal[]> = new EventEmitter<ScheduleAppointmentViewModal[]>();

	constructor(private matDialog: MatDialog) {
		super();
	}

	public get isOffDuty(): boolean {
		return this.scheduleData?.event?.meta?.duty_type?.name === DutyTypeEnum.OFF_DUTY;
	}

	public get isHoliday(): boolean {
		return this.scheduleData?.event?.meta?.is_holiday === 1;
	}

  public get isPresentOrFuture(): boolean {
    const currentDateTime = getCurrentLocalDateTime("YYYY-MM-DD HH:mm");
    const formattedStartTime = formatDateTime(this.scheduleData?.event?.meta?.start_time, "YYYY-MM-DD HH:mm");
    const formattedEndTime = formatDateTime(this.scheduleData?.event?.meta?.end_time, "YYYY-MM-DD HH:mm");

		return isTimeBetween(currentDateTime, formattedStartTime, formattedEndTime, "YYYY-MM-DD HH:mm") || isAfter(currentDateTime, formattedStartTime);
  }

	public slotClicked() {
		if (!this.scheduleData?.event?.meta?.master_off_duty && this.scheduleData?.event?.meta?.hospital_name) {
			this.eventClicked.emit(this.scheduleData);
		}
	}

	public onDutySchedule(event: any) {
		event.stopPropagation();
		if (!this.isPresentOrFuture) return;
		this.openOnDuty(this.scheduleData?.event?.meta);
	}

	public openAptsList(event: Event) {
		event.stopPropagation();

		this.aptCountClicked.emit([this.scheduleData.event.meta]);
	}

	public openOnDuty(data: any) {
		this.matDialog
			.open(OnDutyDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH_XL,
				data: {
					staffDetails: data // send staff-details
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: any) => {
					this.onDutyClicked.emit(this.scheduleData);
				}
			});
	}
}
