import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { ScheduleServiceDayEnum } from '@shared/enums/schedule-master.enum';
import { getDifferenceBetweenTwoTimes } from '@shared/functions';
import { ScheduleMasterServiceTimingsViewModel } from '@shared/models/view/schedule-appointment.view';
import { ChipSetComponent } from '@ui/chips/chip-set/chip-set.component';
import { IconComponent } from '@ui/icon/icon.component';
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
  standalone: true,
  imports: [
    CommonModule,
    IconComponent,
    ChipSetComponent,
    TranslocoModule,
  ],
  selector: 'app-view-schedule-interval',
  templateUrl: './view-schedule-interval.component.html',
  styleUrls: ['./view-schedule-interval.component.scss'],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "scheduleMaster" }]
})
export class ViewScheduleIntervalComponent {
  @Input() timeSlots: ScheduleMasterServiceTimingsViewModel[];
  @Input() serviceDate: string;
  @Input() serviceDay: string;
  @Input() isFrequencyRepeat: number;
  public statusEnum = StatusEnum;

  public serviceDayColor: Map<string, StatusEnum> = new Map(
		Object.entries({
			[ScheduleServiceDayEnum.MONDAY]: StatusEnum.yellow,
			[ScheduleServiceDayEnum.TUESDAY]: StatusEnum.pink,
      [ScheduleServiceDayEnum.WEDNESDAY]: StatusEnum.cyan,
      [ScheduleServiceDayEnum.THURSDAY]: StatusEnum.orange,
      [ScheduleServiceDayEnum.FRIDAY]: StatusEnum.primary,
      [ScheduleServiceDayEnum.SATURDAY]: StatusEnum.purple,
      [ScheduleServiceDayEnum.SUNDAY]: StatusEnum.error,
		})
	);

  public findTimeDiff(startTime: string, endTime: string): string {
    const diff = getDifferenceBetweenTwoTimes(startTime, endTime);

    let diffArr = [];

    if(diff?.hours) {
      diffArr.push(`${diff.hours}Hr.`);
    }

    if(diff?.minutes) {
      diffArr.push(`${diff.minutes}Hr.`);
    }

    return (diffArr) ? `(${diffArr.join(" ")})` : ``;
  }
}
