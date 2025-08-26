import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, Input, OnInit } from "@angular/core";
import { FormArray, FormControl, Validators, FormGroup } from "@angular/forms";
import { TranslocoModule } from "@jsverse/transloco";
import { deepClone } from "@shared/functions";
import { IIcdStandardTime } from "@shared/models/forms/corp-catalog-prescription-value.form";
import { ButtonComponent } from "@ui/button/button.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { IconComponent } from "@ui/icon/icon.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

@Component({
	selector: "app-ipd-standard-time",
	templateUrl: "./ipd-standard-time.component.html",
	styleUrls: ["./ipd-standard-time.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		PopoverModule,
		InputCheckboxComponent,
		InputTimeComponent,
		ButtonComponent,
		IconComponent,
		TranslocoModule,
		InputTextComponent
	],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class IpdStandardTimeComponent implements OnInit {
	@Input({ required: true }) form: FormGroup<IIcdStandardTime>;
	protected isPopoverOpen: boolean = false;
  public SameTimeError:boolean=false;
	private _tempFormValue: FormGroup<IIcdStandardTime>["value"];

    constructor(
      private utilityService: UtilityService,
    ) {}

  ngOnInit() {
   
  }
	protected closePopover(): void {
		this.isPopoverOpen = false;

		this.form.patchValue(this._tempFormValue);

		if (this.form.value.is_prn) {
			this.form.controls.frequency_time.disable();
		} else {
			this.form.controls.frequency_time.enable();
		}
	}

	protected viewNote(): void {
		this.isPopoverOpen = true;
		this._tempFormValue = deepClone(this.form.value);
	}

	protected onSave(): void {
    if (this.form.controls.frequency_time.invalid) {
        this.form.markAllAsTouched();
        return;
    }

    if (this.form.controls.is_prn.value) {
        this.form.controls.frequency_time_text.setValue("-");

        for (let i = 1; i < this.form.controls.frequency_time.controls.length; i++) {
            this.form.controls.frequency_time.controls.pop();
        }
        this.form.controls.frequency_time.at(0)?.reset();
        this.isPopoverOpen = false;
    } 
    const frequencyTimes = this.form.value.frequency_time?.filter(value => value !== null) as string[];
    if (this.hasDuplicates(frequencyTimes)) {
      this.utilityService.displayErrorSnackbarWithMessage("Duplicate Time Not Allowed")       
        return;
    } 
else {
        const joinedTimes = frequencyTimes.join(", ");
        this.form.controls.frequency_time_text.setValue(joinedTimes);
    }

    this.isPopoverOpen = false;
}

hasDuplicates(arr: string[]): boolean {
    const uniqueValues = new Set<string>();
    for (const value of arr) {
        if (uniqueValues.has(value)) {
            return true; 
        }
        uniqueValues.add(value);
    }
    return false; 
}

	protected onAddFrequencyTime(formControl: FormArray<FormControl<string | null>>): void {
		formControl.push(new FormControl<string | null>(null, Validators.required));
	}

	protected onDeleteFrequencyTime(formControl: FormArray<FormControl<string | null>>, index: number): void {
		formControl.removeAt(index);
	}

	protected isPrnChanges(formControl: FormGroup<IIcdStandardTime>["controls"], value: boolean): void {
		if (value) {
			formControl.frequency_time.disable();
		} else {
			formControl.frequency_time.enable();
		}
	}
}
