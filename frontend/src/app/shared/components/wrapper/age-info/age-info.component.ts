import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { MatTooltipModule } from "@angular/material/tooltip";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { AgePipe } from "@shared/pipes/age.pipe";
import { ConcealPatientPipe } from "@shared/pipes/conceal-patient.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

@Component({
	selector: "app-age-info",
	standalone: true,
	imports: [
		CommonModule,
		TextInfoComponent,
		TranslocoModule,
		MatTooltipModule,
		AgePipe,
		IsEmptyPipe,
		ConcealPatientPipe
	],
	templateUrl: "./age-info.component.html",
	styleUrls: ["./age-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class AgeInfoComponent {
	@Input() ageOnDate: string | null;
	@Input() dob: string;
	@Input() isConceal: boolean = false;
	@Input() ageInYears: number;
	@Input() displayFormat: AgeDisplayFormatEnum = AgeDisplayFormatEnum.NONE;
	@Input() tooltipDisplayFormat: AgeDisplayFormatEnum = AgeDisplayFormatEnum.FULL;
	@Input() isTooltipDisabled = false;
	@Input() isTitleVisible = true;
	@Input() isNowrap = false;
}
