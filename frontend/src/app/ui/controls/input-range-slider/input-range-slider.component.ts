import { CommonModule } from "@angular/common";
import { Component, Input, OnInit } from "@angular/core";
import { FormControl, FormsModule, Validators } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";

import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";
import { InputTextComponent } from "../input-text/input-text.component";
import { NgxSliderModule, Options } from "@angular-slider/ngx-slider";
import { CURRENCY_SYMBOL } from "@shared/constants/utility";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";
import { getLocalStorageItem } from "@shared/functions";

@Component({
	standalone: true,
	selector: "app-input-range-slider",
	templateUrl: "./input-range-slider.component.html",
	styleUrls: ["./input-range-slider.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }],
	imports: [CommonModule, InputTextComponent, FormsModule, NgxSliderModule, TranslocoModule, TextTitleComponent]
})
export class InputRangeSliderComponent extends BaseControlComponent implements OnInit {
	@Input() sliderTitle: string = "Range Slider";
  @Input() showSliderTitle: boolean = true;
  @Input() showSlider: boolean = true;
	@Input() sliderStartRange: number = 0;
	@Input() sliderEndRange: number = 100;
	@Input() minInputBoxTitle: string = "Minimum Value";
	@Input() maxInputBoxTitle: string = "Maximum Value";
	@Input() currencySymbol = CURRENCY_SYMBOL;
	@Input() hideSliderLabels: boolean = true;
	@Input() isSliderDisabled: boolean = false;
	@Input() showInputBoxes: boolean = true;
  @Input() setDefaultValue: boolean = true;
	@Input() bedValues:any;
	@Input() bedValues2:any;

	public sliderOptionConfig: Options = {
		floor: this.sliderStartRange,
		ceil: this.sliderEndRange,
		disabled: this.isSliderDisabled,
		hideLimitLabels: this.hideSliderLabels,
		hidePointerLabels: this.hideSliderLabels
	};
	public minValue: number = 0;
	public maxValue: number = 0;
	public minValueControl = new FormControl<number | null>(null, {
		validators: [Validators.pattern(/^[0-9.()]+$/)]
	});
	public maxValueControl = new FormControl<number | null>(null, {
		validators: [Validators.pattern(/^[0-9.()]+$/)]
	});

	ngOnInit() {}

	ngAfterViewInit() {
		this.sliderOptionConfig = {
			floor: this.sliderStartRange,
			ceil: this.sliderEndRange,
			disabled: this.isSliderDisabled,
			hideLimitLabels: this.hideSliderLabels,
			hidePointerLabels: this.hideSliderLabels
		};
    if(this.setDefaultValue){
      this.getFormControlValue();
    }
		

		setTimeout(() => {
			if(this.bedValues){
				this.minValue = this.bedValues;
				this.maxValue = 24;
			}
		}, 300);
		
	}

	public onSliderValueChanged(value: number) {
		this.setFormControlValue();
		this.minValueControl.setValue(this.minValue);
		this.maxValueControl.setValue(this.maxValue);
	}

	public onInputBlur(from: string) {
		if (from === "MIN_VALUE") {
			if (this.minValueControl.value && this.minValueControl.value > this.sliderEndRange) {
				this.minValue = this.sliderEndRange - 10;
				this.minValueControl.setValue(this.sliderEndRange - 10);
			} else {
				this.minValue = this.minValueControl.value ? this.minValueControl.value : this.sliderEndRange - 10;
			}
		} else {
			if (this.maxValueControl.value && this.maxValueControl.value > this.sliderEndRange) {
				this.maxValue = this.sliderEndRange;
				this.maxValueControl.setValue(this.sliderEndRange);
			} else {
				this.maxValue = this.maxValueControl.value ? this.maxValueControl.value : this.sliderEndRange;
			}
		}
		this.setFormControlValue();
	}

	private setFormControlValue() {
		this.control.setValue({
			MIN_VALUE: this.minValue,
			MAX_VALUE: this.maxValue
		});
	}

	private getFormControlValue() {
		const initialValue = this.control.value;
        if (initialValue && initialValue.MIN_VALUE !== undefined && initialValue.MAX_VALUE !== undefined) {
            this.minValue = initialValue.MIN_VALUE;
            this.maxValue = initialValue.MAX_VALUE;
        } else {
            this.minValue = this.sliderStartRange;
            this.maxValue = this.sliderEndRange;
        }

        this.minValueControl.setValue(this.minValue);
        this.maxValueControl.setValue(this.maxValue);
      	}
}
