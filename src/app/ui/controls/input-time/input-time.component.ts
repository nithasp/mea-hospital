import { NgxMatTimepickerModule } from "ngx-mat-timepicker";

import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, Output } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MAT_DATE_FORMATS } from "@angular/material/core";
import { MatInputModule } from "@angular/material/input";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { MY_DATE_FORMATS } from "@shared/constants/date-time";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";

import { TextTitleComponent } from "../../text/text-title/text-title.component";

@Component({
	selector: "app-input-time",
	standalone: true,
	templateUrl: "./input-time.component.html",
	styleUrls: ["./input-time.component.scss"],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "ui" },
		{ provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }
	],
	imports: [
		CommonModule,
		MatInputModule,
		ReactiveFormsModule,
		IconComponent,
		ButtonComponent,
		TranslocoModule,
		TextTitleComponent,
		NgxMatTimepickerModule
	]
})
export class InputTimeComponent extends BaseControlComponent {
	@Input() minTime: any = null;
	@Input() maxTime: any = null;
	@Input() format: number | null = null;
	@Input() minutesGap: number;
	@Input() startAt = "";
	@Input() errorInvalidTime: string = "";
	@Input() isLabel = true;
	@Input() headerText: string | null = "";
	@Input() hoursOnly: boolean = false;
	@Output() timeChanged = new EventEmitter<string>();
	@Output() pickerClosed = new EventEmitter<void>();

	timeChangeHandler(event: any) {
		this.timeChanged.emit(event);
	}
}
