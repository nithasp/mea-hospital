import { NgxSliderModule, Options } from "@angular-slider/ngx-slider";

import { CommonModule } from "@angular/common";
import { Component, Input, OnInit } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";

import { InputTextComponent } from "../input-text/input-text.component";

@Component({
	selector: "app-input-slider",
	templateUrl: "./input-slider.component.html",
	styleUrls: ["./input-slider.component.scss"],
	imports: [CommonModule, InputTextComponent, FormsModule, NgxSliderModule],
	standalone: true
})
export class InputSliderComponent extends BaseControlComponent implements OnInit {
	@Input() isRangeIndicator: boolean = true;
	@Input() maxValue: number = 100;
	@Input() value: number = 0;
	// TODO: Need to merge options config which is passed as input
	@Input() sliderOptionConfig: Options = {
		floor: 0,
		ceil: 5,
		step: 1,
		// stepsArray: [
		// 	{
		// 		value: 1
		// 	},
		// 	{
		// 		value: 2
		// 	},
		// 	{
		// 		value: 3
		// 	},
		// 	{
		// 		value: 4
		// 	},
		// 	{
		// 		value: 5
		// 	}
		// ],
		showSelectionBar: true,
		showTicks: true,
		disabled: this.isDisabled,
		autoHideLimitLabels: true,
		hideLimitLabels: true,
		hidePointerLabels: true
		// ticksArray: [0, 1.2, 2, 2.8, 4]
	};

	ngOnInit() {
		this.setControlInitialValue();
	}

	setControlInitialValue() {
		if (this.value && !this.control.value) {
			this.control.setValue(this.value);
		} else if (this.control.value && !this.value) {
			this.value = this.control.value;
		}
	}

	onSliderValueChanged(value: number) {
		this.control.setValue(value);
	}

	onInputBlur() {
		if (this.control.value > this.maxValue) {
			this.control.setValue(this.maxValue);
		}
		this.value = this.control.value;
	}
}
