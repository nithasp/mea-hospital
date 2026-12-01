import { CommonModule } from "@angular/common";
import { Component, Input, OnInit } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { EmergencyAndAccidentForm } from "@shared/models/forms/emergency-and-accident.form";
import { EmergencyAndAccidentViewModel } from "@shared/models/view/emergency-and-accident.view";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { TranslateDataPipe } from "@shared/pipes/translate-data.pipe";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

@Component({
  selector: "app-accident-form",
  standalone: true,
  templateUrl: "./accident-form.component.html",
  styleUrl: "./accident-form.component.scss",
	imports: [
		CommonModule,
		TranslocoModule,

		BlockInfoComponent,
		InputCheckboxComponent,
		InputTextComponent,
		InputTextareaComponent,
		InputRadioComponent,
		TextInfoComponent,
		ChipComponent,

		IsEmptyPipe,
		TranslateDataPipe
	],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "opd" },
	]
})
export class AccidentFormComponent extends BaseComponent implements OnInit {
	@Input() emergencyAndAccidentForm: FormGroup<EmergencyAndAccidentForm>;
	@Input() emergencyAndAccidentViewModel: EmergencyAndAccidentViewModel;
	@Input() isViewOnly: boolean = false;

	public emergencyAccidentStatus: IRadio[] = [];

	constructor(
		private _sharedWrapperService: SharedWrapperService,
	) {
		super();
	}

	ngOnInit(): void {
		this.getEnumTypeData();
	}

	private getEnumTypeData(): void {
		this._sharedWrapperService
			.getEnumTypeRadioId({ enum_type: EnumTypesApiEnum.EMERGENCY_ACCIDENT_STATUS })
			.pipe(
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: (res) => {
					this.emergencyAccidentStatus = res ?? [];
				}
			})
	}

}
