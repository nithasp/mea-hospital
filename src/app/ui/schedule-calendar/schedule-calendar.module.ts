import { CalendarDateFormatter, CalendarModule, DateAdapter } from "angular-calendar";
import { adapterFactory } from "angular-calendar/date-adapters/moment";
import moment from "moment";

import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatTooltipModule } from "@angular/material/tooltip";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { CommonTimePipe } from "@shared/pipes/common-time.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { InputDayMonthYearComponent } from "@ui/controls/input-day-month-year/input-day-month-year.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";

import { BlockEmptyComponent } from "../blocks/block-empty/block-empty.component";

import { AppointmentTemplateComponent } from "./appointment-template/appointment-template.component";
import { DayRoomViewComponent } from "./day-room-view/day-room-view.component";
import { EventBlankTemplateComponent } from "./event-blank-template/event-blank-template.component";
import { CustomDateFormatter } from "./service/ custom-date-formatter.provider";
import { DayViewSchedulerCalendarUtils } from "./service/day-view-scheduler-calendar-utils.service";
import { WeekRoomViewComponent } from "./week-room-view/week-room-view.component";
import { ScheduleCalendarComponent } from "./schedule-calendar.component";
import { FormatDateTimePipe } from "@shared/pipes/format-date-time.pipe";

export function momentAdapterFactory() {
	return adapterFactory(moment);
}

@NgModule({
	declarations: [
		ScheduleCalendarComponent,
		DayRoomViewComponent,
		AppointmentTemplateComponent,
		WeekRoomViewComponent,
		EventBlankTemplateComponent
	],
	providers: [
		{
			provide: CalendarDateFormatter,
			useClass: CustomDateFormatter
		},
		{ provide: TRANSLOCO_SCOPE, useValue: "ui" },
		DayViewSchedulerCalendarUtils
	],
	exports: [ScheduleCalendarComponent],
	imports: [
		CommonModule,
		CalendarModule.forRoot({
			provide: DateAdapter,
			useFactory: momentAdapterFactory
		}),
		TranslocoModule,
		SelectComponent,
		ButtonComponent,
		IconComponent,
		TextBadgeComponent,
		CommonDatePipe,
		CommonTimePipe,
		ChipComponent,
		InputDayMonthYearComponent,
		IsEmptyPipe,
		PopoverModule,
		MatTooltipModule,
		TabComponent,
		LoaderContentComponent,
		BlockEmptyComponent,
		FormatDateTimePipe
	]
})
export class ScheduleCalendarModule {}
