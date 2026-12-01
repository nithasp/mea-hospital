import { Moment } from "moment";

import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, Output } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from "@angular/material/core";
import { MatDatepicker, MatDatepickerModule } from "@angular/material/datepicker";
import { MatInputModule } from "@angular/material/input";
import { MAT_MOMENT_DATE_ADAPTER_OPTIONS } from "@angular/material-moment-adapter";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { MY_MONTH_FORMATS } from "@shared/constants/date-time";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";
import { CustomMomentDateAdapter } from "@shared/adapters";

@Component({
	selector: "app-input-month",
	standalone: true,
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
			useValue: MY_MONTH_FORMATS
		},
		{ provide: TRANSLOCO_SCOPE, useValue: "ui" }
	],
	templateUrl: "./input-month.component.html",
	styleUrls: ["./input-month.component.scss"]
})
export class InputMonthComponent extends BaseControlComponent {
	@Input() readonly = true;
	@Input() isLabel = true;
	@Input() isClearHidden = false;
	@Output() monthSelected: EventEmitter<string> = new EventEmitter<string>();
	@Input() maxDate: string | null = null;

	clearPicker($event: MouseEvent) {
		$event.stopPropagation();
		this.control.reset();
	}

	monthSelectedHandler(normalizedMonth: Moment, datePickerRef: MatDatepicker<any>) {
		this.control.setValue(normalizedMonth);
		this.monthSelected.emit(normalizedMonth?.format());
		datePickerRef.close();
	}
}
