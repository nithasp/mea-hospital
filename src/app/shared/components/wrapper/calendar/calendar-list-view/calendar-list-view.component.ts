import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from "@angular/core";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { IconComponent } from "@ui/icon/icon.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { BaseComponent } from "@shared/components/base/base.component";
import { AppointmentViewModel } from "@shared/models/view/appointment.view";
import _ from "lodash";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { CommonDateTimePipe } from "@shared/pipes/common-date-time.pipe";
import { CommonTimePipe } from "@shared/pipes/common-time.pipe";
import { TranslocoModule } from "@jsverse/transloco";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { CommonModule } from "@angular/common";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { formatDateTime } from "@shared/functions/date.functions";
import { CalendarEvent } from "angular-calendar";
import moment from "moment";

export interface CalendarListView {
	date: string;
	month: number;
	year: number;
	value: AppointmentViewModel[];
}

@Component({
	selector: "app-calendar-list-view",
	standalone: true,
	templateUrl: "./calendar-list-view.component.html",
	styleUrls: ["./calendar-list-view.component.scss"],
	imports: [
		CommonModule,
		BlockInfoComponent,
		TextBadgeComponent,
		ChipSetComponent,
		IconComponent,
		CommonDateTimePipe,
		TranslocoModule,
		CommonDatePipe,
		CommonTimePipe,
		PersonComponent,
		IsEmptyPipe
	]
})
export class CalendarListViewComponent extends BaseComponent implements OnChanges {
	@Input() calenderData: CalendarEvent[];
	@Input() listViewDate: Date;
	@Output() eventClicked = new EventEmitter();
	sortListDateWiseData: Array<CalendarListView> = [];
	displayList: { date: Date; value: CalendarEvent<any>[] }[] = [];

	onClickEvent(data: any) {
		this.eventClicked.emit(data);
	}

	getDisplayList() {
		const display = _.groupBy(this.calenderData, item => moment(item.start).format("DD-MM-YYYY"));
		this.displayList = Object.keys(display).map(key => ({
			date: moment(key, "DD-MM-YYYY").toDate(),
			value: display[key]
		}));
	}

	ngOnChanges(changes: SimpleChanges) {
		this.getDisplayList();
		if (changes && changes["calenderData"] && !changes["calenderData"].firstChange) {
			const sortedList = this.sortListDateWise(changes["calenderData"].currentValue);
			for (const sortedListKey in sortedList) {
				let obj = {} as CalendarListView;
				const elementExistIndex = this.sortListDateWiseData.findIndex(
					i => formatDateTime(i.date, "DD-MM-YYYY") === formatDateTime(sortedListKey, "DD-MM-YYYY")
				);
				if (elementExistIndex === -1) {
					obj.date = sortedListKey;
					obj.month = new Date(sortedListKey).getMonth();
					obj.year = new Date(sortedListKey).getFullYear();
					obj.value = sortedList[sortedListKey];
					this.sortListDateWiseData.push(obj);
				} else {
					this.sortListDateWiseData[elementExistIndex].value.push(...sortedList[sortedListKey]);
				}
			}
		}
	}

	sortListDateWise(appointments: AppointmentViewModel[]) {
		if (!appointments.length) {
			return;
		}
		return _.groupBy(appointments, "startDateTime");
	}
}
