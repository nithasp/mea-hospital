import { DAYJS_DATE_FORMAT } from '@shared/constants/date-time';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateDataPipe } from '@shared/pipes/translate-data.pipe';
import { TranslocoModule } from '@jsverse/transloco';
import { formatDate } from '@shared/functions';

@Component({
  selector: 'app-schedule-all-day-event-template',
  standalone: true,
  imports: [CommonModule, MatTooltipModule, TranslocoModule, TranslateDataPipe],
  templateUrl: './schedule-all-day-event-template.component.html',
  styleUrls: ['./schedule-all-day-event-template.component.scss']
})
export class ScheduleAllDayEventTemplateComponent {
	@Input() scheduleData: any;
  @Input() locale: string;

	get dateTooltip(): string {
		if(this.scheduleData?.event?.meta?.isPeriodDate) {
			return `${formatDate(this.scheduleData?.event?.meta?.holidayStartDate, DAYJS_DATE_FORMAT)} - ${formatDate(this.scheduleData?.event?.meta?.holidayEndDate, DAYJS_DATE_FORMAT)}`;
		} else {
			return formatDate(this.scheduleData?.event?.meta?.holidayDate, DAYJS_DATE_FORMAT);
		}
	}
}
