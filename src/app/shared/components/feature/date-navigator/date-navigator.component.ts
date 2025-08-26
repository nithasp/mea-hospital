import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { InputDateComponent } from '@ui/controls/input-date/input-date.component';
import { InputDateRangeComponent } from '@ui/controls/input-date-range/input-date-range.component';
import { ButtonComponent } from '@ui/button/button.component';
import { IconComponent } from '@ui/icon/icon.component';
import { FormControl } from '@angular/forms';
import { addDurationWIthFormat, formatDate, getCurrentLocalDateTime, subtracturationWithFormat } from '@shared/functions';
import { DATE_PAYLOAD_FORMAT } from '@shared/constants/date-time';

interface IDateChanges {
	date: string;
	from_date: string;
	to_date: string;
}

@Component({
  selector: 'app-date-navigator',
  standalone: true,
  templateUrl: './date-navigator.component.html',
  styleUrls: ['./date-navigator.component.scss'],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }],
  imports: [
		CommonModule,
		TranslocoModule,

		ButtonComponent,
		IconComponent,
		InputDateComponent,
		InputDateRangeComponent,
	],
})
export class DateNavigatorComponent implements OnInit, OnChanges {
	@Input() viewType: "date" | "date-range" = "date";
	@Input() defaultDate: string | null;
	@Input() dateRangeMaxDays: number | null;
	@Input() minDate: string | null = null;
	@Input() maxDate: string | null = null;
	@Input() isDisabled: boolean = false;

	@Output() dateChanged: EventEmitter<Partial<IDateChanges>> = new EventEmitter<Partial<IDateChanges>>();

	ngOnInit(): void {
		if (this.viewType === 'date') {
      this.setDateControl();
    }
	}

  ngOnChanges(changes: SimpleChanges): void {
    if (this.viewType === 'date' && changes['defaultDate'] && !changes['defaultDate'].isFirstChange()) {
      this.setDateControl();
    }
  }

  private setDateControl(): void {
    this.dateControl.setValue(this.defaultDate ?? getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT));
    this.emitDateChanges(false);
  }

	get isPreviousDisabled(): boolean {
		let curDate = this.dateControl.value;
		if(typeof curDate !== "string") {
			curDate = formatDate(curDate, DATE_PAYLOAD_FORMAT);
		}
		return this.minDate === curDate;
	}

	get isNextDisabled(): boolean {
		let curDate = this.dateControl.value;
		if(typeof curDate !== "string") {
			curDate = formatDate(curDate, DATE_PAYLOAD_FORMAT);
		}
		return this.maxDate === curDate;
	}

	public dateControl = new FormControl()

	public navigateDate(mode: "inc" | "dec") {
		const curDate = this.dateControl.value;

		this.dateControl.setValue(
			(mode === "inc")
			? addDurationWIthFormat(curDate, 1, "day", DATE_PAYLOAD_FORMAT)
			: subtracturationWithFormat(curDate, 1, "day", DATE_PAYLOAD_FORMAT)
		);

		this.emitDateChanges();
	}

	public emitDateChanges(format: boolean = false) {
		if(this.viewType === "date") {
			this.dateChanged.emit({
				date: format ? formatDate(this.dateControl.value, DATE_PAYLOAD_FORMAT) : this.dateControl.value
			});
		}
	}
}
