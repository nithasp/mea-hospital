import { Component, EventEmitter, Input, Output } from "@angular/core";
import { FormControl } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";

@Component({
	selector: "app-lab-result-value-range",
	templateUrl: "./lab-result-value-range.component.html",
	styleUrls: ["./lab-result-value-range.component.scss"]
})
export class LabResultValueRangeComponent extends BaseComponent {
	@Input() low: FormControl;
	@Input() high: FormControl;
	@Input() unit: string;
	@Output() valueChanged = new EventEmitter<any>();

	constructor() {
		super();
	}

	textValueChanged() {
		if (this.low.value && this.high.value) {
			if (this.high.value <= this.low.value) {
				this.high.setErrors({ inValidRange: true });
			} else {
				this.high.setErrors(null);
			}
		}
		this.valueChanged.emit();
	}
}
