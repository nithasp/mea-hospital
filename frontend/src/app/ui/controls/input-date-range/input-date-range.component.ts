import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { FormGroup, ReactiveFormsModule } from "@angular/forms";
import { MAT_DATE_FORMATS } from "@angular/material/core";
import {
	DateRange,
	ExtractDateTypeFromSelection,
	MatDatepickerInputEvent,
	MatDatepickerModule
} from "@angular/material/datepicker";
import { MatInputModule } from "@angular/material/input";
import { TranslocoModule } from "@jsverse/transloco";
import { MY_DATE_FORMATS } from "@shared/constants/date-time";
import { formatDate, formatLocalDate } from "@shared/functions/date.functions";
import { IDateRange } from "@shared/models/interfaces/base/IBase";
import { ButtonComponent } from "@ui/button/button.component";
import { InputDateRangeForm, InputDateRangeFormModel } from "@ui/controls/input-date-range/input-date-range.form";
import { IconComponent } from "@ui/icon/icon.component";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";

import { TextTitleComponent } from "../../text/text-title/text-title.component";

@Component({
	selector: "app-input-date-range",
	standalone: true,
	templateUrl: "./input-date-range.component.html",
	styleUrls: ["./input-date-range.component.scss"],
	providers: [{ provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }],
	imports: [
		CommonModule,
		MatInputModule,
		MatDatepickerModule,
		ReactiveFormsModule,
		ButtonComponent,
		IconComponent,
		TranslocoModule,
		TextTitleComponent
	]
})
export class InputDateRangeComponent extends BaseControlComponent implements OnInit, OnChanges {
  @Input() minDate: string | null = null;
	@Input() maxDate: string | null = null;
	@Input() isLabel = true;
	@Input() errorInvalidDateRange = "";
	@Input() startDatePlaceholder: string | null = "";
	@Input() endDatePlaceholder: string | null = "";
	@Input() headerText: string | null = "";
  @Input() formatDateLocally: boolean = false;
  @Input() isClearable : boolean = true;

	@Output() dateChanged = new EventEmitter<IDateRange>();

	group = new FormGroup<InputDateRangeForm>(new InputDateRangeForm());

	ngOnInit(): void {
		this.setDefaultDate();
	}

	override ngOnChanges(changes: SimpleChanges) {
		super.ngOnChanges(changes);
		if (changes["control"] && !changes["control"].firstChange) this.setDefaultDate();
	}

	setDefaultDate() {
		const controlValue: InputDateRangeFormModel | null = this.control.value;
		this.group.patchValue({
			begin: controlValue?.begin,
			end: controlValue?.end
		});
	}

	clearPicker($event: MouseEvent) {
		$event.stopPropagation();
		this.resetControl();
	}

	resetControl() {
		this.group.reset();
		this.control.reset();
    this.dateChanged.emit(this.control.value);
	}

	startDateChangeHandler(
		event: MatDatepickerInputEvent<ExtractDateTypeFromSelection<DateRange<string>>, DateRange<string>>
	) {
		if (event.value) {
			this.control.patchValue({ begin: this.formatDateValue(event.value), end: null });
			this.group.controls.end.patchValue(null);
		}
	}

	endDateChangeHandler(
		event: MatDatepickerInputEvent<ExtractDateTypeFromSelection<DateRange<string>>, DateRange<string>>
	) {
		if (event.value) {
			const value = this.control.value;
			this.control.patchValue({ ...value, end: this.formatDateValue(event.value) });
			this.dateChanged.emit(this.control.value);
		}
	}

	onDateRangePickerClosed() {
		const groupValue = this.group.value;
		if (!groupValue.begin && !groupValue.end) {
			this.control.patchValue(null);
		} else if (groupValue.begin && !groupValue.end) {
			this.group.patchValue({ end: this.formatDateValue(groupValue.begin) });
			this.control.patchValue({
				begin: this.formatDateValue(groupValue.begin),
				end: this.formatDateValue(groupValue.begin)
			});
		}
    this.dateChanged.emit(this.control.value);
	}

  private formatDateValue(dateValue: string | Date) {
    return this.formatDateLocally ? formatLocalDate(dateValue) : formatDate(dateValue);
  }
}
