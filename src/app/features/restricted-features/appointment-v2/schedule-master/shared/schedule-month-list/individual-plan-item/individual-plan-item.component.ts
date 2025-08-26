import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, Output } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { DutyTypeEnum } from "@shared/enums/schedule-master.enum";
import { ScheduleAppointmentViewModal } from "@shared/models/view/schedule-appointment.view";
import { CommonTimePipe } from "@shared/pipes/common-time.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { TranslateDataPipe } from "@shared/pipes/translate-data.pipe";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
  selector: "app-individual-plan-item",
  templateUrl: "./individual-plan-item.component.html",
  styleUrls: ["./individual-plan-item.component.scss"],
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    IconComponent,
    ChipComponent,
    IsEmptyPipe,
    CommonTimePipe,
		TranslateDataPipe
  ],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "scheduleMaster" }]
})
export class IndividualPlanItemComponent {
  @Input() eventData: any;
  @Output() aptCountClicked = new EventEmitter<ScheduleAppointmentViewModal[]>();

  public openAptList(event: Event) {
    event.stopPropagation();
    this.aptCountClicked.emit([this.eventData.meta]);
  }

	public get isOffDuty(): boolean {
		return this.eventData?.meta?.duty_type?.name === DutyTypeEnum.OFF_DUTY;
	}

	public get isHoliday(): boolean {
		return this.eventData?.meta?.is_holiday === 1;
	}
}
