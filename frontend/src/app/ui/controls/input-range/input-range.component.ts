import { Component, Input, SimpleChanges } from "@angular/core";
import { TextTitleComponent } from "../../text/text-title/text-title.component";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";
import { InputTextComponent } from "../input-text/input-text.component";
import { FormControl, Validators } from "@angular/forms";
import { TranslocoModule } from "@jsverse/transloco";
import { CommonModule } from "@angular/common";

@Component({
	selector: "app-input-range",
	standalone: true,
	imports: [CommonModule, TextTitleComponent, InputTextComponent, TranslocoModule],
	templateUrl: "./input-range.component.html",
	styleUrl: "./input-range.component.scss"
})
export class InputRangeComponent extends BaseControlComponent {
	@Input() title: string = "Input Range";
	@Input() showTitle: boolean = true;
	@Input() minInputBoxTitle: string = "Minimum Value";
	@Input() maxInputBoxTitle: string = "Maximum Value";
	@Input() middleText: string = "to";
	@Input() maskPattern: string = "000";
	@Input() isReset = false;

	public minValueControl = new FormControl<number | null>(null, {
		validators: [Validators.pattern(/^[0-9.()]+$/)]
	});
	public maxValueControl = new FormControl<number | null>(null, {
		validators: [Validators.pattern(/^[0-9.()]+$/)]
	});

	override ngOnChanges(changes: SimpleChanges) {
		if (changes["isReset"] && !changes["isReset"].firstChange) {
			this.resetState();
			this.control.patchValue(null, { emitEvent: false });
		}
	}

	public onInputBlur(from: string) {
		const minValue = this.minValueControl.value;
		const maxValue = this.maxValueControl.value;

		this.minValueControl.setErrors(null);
		this.maxValueControl.setErrors(null);

		if (minValue !== null && maxValue !== null) {
			if (minValue > maxValue) {
				if (from === "MIN_VALUE") {
					this.minValueControl.setErrors({ maxExceeded: true });
				} else if (from === "MAX_VALUE") {
					this.maxValueControl.setErrors({ minExceeded: true });
				}
			} else {
				this.setFormControlValue();
			}
		}
	}

	private setFormControlValue() {
		this.control.setValue({
			MIN_VALUE: this.minValueControl.value,
			MAX_VALUE: this.maxValueControl.value
		});
	}

	private resetState() {
		this.minValueControl.reset();
		this.maxValueControl.reset();
	}
}
