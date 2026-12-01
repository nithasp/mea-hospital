import { Moment } from "moment";

import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, Output } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from "@angular/material/core";
import { MatDatepicker, MatDatepickerModule } from "@angular/material/datepicker";
import { MatInputModule } from "@angular/material/input";
import { MAT_MOMENT_DATE_ADAPTER_OPTIONS } from "@angular/material-moment-adapter";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { MY_YEAR_FORMATS } from "@shared/constants/date-time";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";
import { CustomMomentDateAdapter } from "@shared/adapters";

@Component({
	selector: "app-input-year",
	standalone: true,
	templateUrl: "./input-year.component.html",
	imports: [
		CommonModule,
		MatInputModule,
		MatDatepickerModule,
		ReactiveFormsModule,
		IconComponent,
		TranslocoModule,
		ButtonComponent
	],
	providers: [
		// {
		// 	provide: DateAdapter,
		// 	useClass: CustomMomentDateAdapter,
		// 	deps: [MAT_DATE_LOCALE, MAT_MOMENT_DATE_ADAPTER_OPTIONS]
		// },
		{
			provide: MAT_DATE_FORMATS,
			useValue: MY_YEAR_FORMATS
		},
		{ provide: TRANSLOCO_SCOPE, useValue: "ui" }
	],
	styleUrls: ["./input-year.component.scss"]
})
export class InputYearComponent extends BaseControlComponent implements OnChanges {
	@Input() minYear: string | null = null;
	@Input() maxYear: string | null = null;
	@Input() isClearHidden = false;
	@Output() yearSelected = new EventEmitter<{
		selectedYear: string;
		datePickerRef: MatDatepicker<any>;
	}>();

	constructor() {
		super();
	}

	yearSelectedHandler(year: Moment, datePickerRef: MatDatepicker<any>) {
		this.yearSelected.emit({ selectedYear: year.format("YYYY"), datePickerRef: datePickerRef });
		this.control.setValue(year);
		datePickerRef.close();
	}

	clearPicker($event: MouseEvent) {
		$event.stopPropagation();
		this.control.reset();
	}
}
