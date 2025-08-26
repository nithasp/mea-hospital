import { Component, EventEmitter, Output } from "@angular/core";
import { CommonModule } from "@angular/common";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { CustomBaseComponent } from "src/app/features/restricted-features/setting/core/components/base/custom-base.component";

import { FormControl } from "@angular/forms";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatDatepickerModule } from "@angular/material/datepicker";

import { DateAdapter } from "@angular/material/core";
import { MAT_MOMENT_DATE_ADAPTER_OPTIONS } from "@angular/material-moment-adapter";
import { MAT_DATE_FORMATS, MAT_DATE_LOCALE } from "@angular/material/core";
import { MatDatepicker } from "@angular/material/datepicker";
import { MatInputModule } from "@angular/material/input";
import { ReactiveFormsModule } from "@angular/forms";
import  _moment from "moment";
import { default as _rollupMoment, Moment } from "moment";
import { DATE_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { CustomMomentDateAdapter } from "@shared/adapters";

const moment = _rollupMoment || _moment;
export const MY_FORMATS = {
	parse: {
		dateInput: "MM/YYYY"
	},
	display: {
		dateInput: "MM/YYYY",
		monthYearLabel: "MMM YYYY",
		dateA11yLabel: "LL",
		monthYearA11yLabel: "MMMM YYYY"
	}
};

@Component({
	selector: "app-datepicker-month-year",
	templateUrl: "./datepicker-month-year.component.html",
	styleUrls: ["./datepicker-month-year.component.scss"],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "cms" },
		// {
		// 	provide: DateAdapter,
		// 	useClass: CustomMomentDateAdapter,
		// 	deps: [MAT_DATE_LOCALE, MAT_MOMENT_DATE_ADAPTER_OPTIONS]
		// },
		// { provide: MAT_DATE_FORMATS, useValue: MY_FORMATS }
	],
	standalone: true,
	imports: [CommonModule, TranslocoModule, ReactiveFormsModule, MatFormFieldModule, MatDatepickerModule, MatInputModule]
})
export class DatepickerMonthYearComponent extends CustomBaseComponent {
	@Output() getDatePayload: EventEmitter<string> = new EventEmitter<string>();
	date = new FormControl(moment().startOf("year"));

	setMonthAndYear(normalizedMonthAndYear: Moment, datepicker: MatDatepicker<Moment>) {
		const ctrlValue = this.date.value ?? moment();
		ctrlValue.month(normalizedMonthAndYear.month());
		ctrlValue.year(normalizedMonthAndYear.year());
		this.date.setValue(ctrlValue);

		const datePayload = _moment(ctrlValue).format(DATE_PAYLOAD_FORMAT).split("-");
		const customDatePayload = `${datePayload[0]}-${datePayload[1]}-01`;
		this.getDatePayload.emit(customDatePayload);
		datepicker.close();
	}
}
