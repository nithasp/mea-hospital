import { CalendarModule } from "angular-calendar";

import { CommonModule, DatePipe } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatTooltipModule } from "@angular/material/tooltip";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { CommonTimePipe } from "@shared/pipes/common-time.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { InputDayMonthYearComponent } from "@ui/controls/input-day-month-year/input-day-month-year.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { DayViewSchedulerCalendarUtils } from "@ui/schedule-calendar/service/day-view-scheduler-calendar-utils.service";
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";

import { GetDeptUniquePipe } from "./get-dept-unique.pipe";
import { GetDoctorNamePipe } from "./get-doctor-name.pipe";
import { ScheduleDoctorCalenderComponent } from "./schedule-doctor-calender.component";

@NgModule({
	declarations: [ScheduleDoctorCalenderComponent],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }, DayViewSchedulerCalendarUtils, DatePipe],
	exports: [ScheduleDoctorCalenderComponent],
	imports: [
		CommonModule,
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
		GetDoctorNamePipe,
		GetDeptUniquePipe,
		CalendarModule
	]
})
export class ScheduleDoctorCalenderModule {}
