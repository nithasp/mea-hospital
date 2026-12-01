import { Component, Input } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { OpdCheckupOralForm, OpdCheckupOralFormModel } from "@shared/models/forms/opd-checkup-oral.form";
import { OpdCheckupForm } from "@shared/models/forms/opd-checkup.form";
import { OpdCheckupViewModel } from "@shared/models/view/opd-checkup.view";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { forkJoin } from "rxjs";

@Component({
	selector: "app-opd-checkup-oral",
	templateUrl: "./opd-checkup-oral.component.html",
	styleUrl: "./opd-checkup-oral.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class OpdCheckupOralComponent extends BaseComponent {
	@Input() checkUpDetail: OpdCheckupViewModel;
	@Input() checkUpForm: FormGroup<OpdCheckupForm>;

	public isEnumLoading = false;
	public oralHygieneOptions: Array<AutoCompleteOption<any>> = [];
	public gumsConditionOptions: Array<AutoCompleteOption<any>> = [];
	public messageMaxChar = TEXT_AREA_MAX_CHARS;
	public oralHygieneRadioData: IRadio[] = [];
	public gumsConditionRadioData: IRadio[] = [];
	public otherOralCheckboxOptions: Array<{ controlName: keyof OpdCheckupOralForm; label: string, width: string }> = [
		{ controlName: "tartar", label: "tartar", width: "w-[7%]" },
		{ controlName: "oral_ulcer", label: "oral_ulcer",  width: "w-[10%]" },
		{ controlName: "torus_palatinus", label: "torus_palatinus",  width: "w-[15%]" },
		{ controlName: "dentures_to_fixing", label: "dentures_to_fixing",  width: "w-[18%]" },
		{ controlName: "other", label: "other",  width: "w-[10%]" }
	];

	constructor(public fb: FormBuilder, private sharedWrapperService: SharedWrapperService) {
		super();
	}

	ngOnInit(): void {
		this.getEnumData();
	}

	public getEnumData() {
		this.isEnumLoading = true;

		forkJoin([
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.OPD_CHECKUP_ORAL_HYGIENE }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.OPD_CHECKUP_GUMS_CONDITION })
		]).subscribe({
			next: ([oralHygieneOptions, gumsConditionOptions]) => {
				this.oralHygieneOptions = oralHygieneOptions;
				this.gumsConditionOptions = gumsConditionOptions;

				this.oralHygieneOptions.forEach(_x => {
					this.oralHygieneRadioData.push({
						value: _x.id,
						label: _x.value.toString(),
						thaiLabel: _x.thaiValue?.toString() ?? ""
					});
				});

				this.gumsConditionOptions.forEach(_x => {
					this.gumsConditionRadioData.push({
						value: _x.id,
						label: _x.value.toString(),
						thaiLabel: _x.thaiValue?.toString() ?? ""
					});
				});
			},
			complete: () => (this.isEnumLoading = false)
		});
	}

	public get oralFormGroup(): FormGroup<OpdCheckupOralForm> {
		return this.checkUpForm.controls.oral_examination as FormGroup;
	}

  public onTeethCheckboxChanges(type: 'teeth-filling' | 'tooth-extraction'): void {
    (type === 'teeth-filling') ? this.oralFormGroup.controls.teeth_filling_count.setValue(null) : this.oralFormGroup.controls.tooth_extraction_count.setValue(null);
  }

}
