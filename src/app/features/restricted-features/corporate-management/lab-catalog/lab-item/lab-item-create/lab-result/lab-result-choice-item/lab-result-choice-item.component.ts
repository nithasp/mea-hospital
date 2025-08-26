import { Component, EventEmitter, Input, Output } from "@angular/core";
import { FormArray, FormControl, FormGroup } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";

@Component({
	selector: "app-lab-result-choice-item",
	templateUrl: "./lab-result-choice-item.component.html",
	styleUrls: ["./lab-result-choice-item.component.scss"]
})
export class LabResultChoiceItemComponent extends BaseComponent {
	@Input() type: string;
	@Input() formValues: FormGroup;
	@Input() classList: string = "";
	@Output() rowAdded: EventEmitter<{ type: string }> = new EventEmitter<{ type: string }>();
	@Output() valueChanged = new EventEmitter<any>();
	@Output() choiceItemDelete: EventEmitter<number> = new EventEmitter<number>();

	public addIndividualChoice(type: string) {
		this.rowAdded.emit({ type });
	}

	get formC() {
		return this.formValues.controls[this.type] as FormArray;
	}

	public removeIndividualChoice(index: number) {
		this.formC.removeAt(index);
		this.choiceItemDelete.emit(this.formValues.controls["lab_result_id"].value);
	}

	textValueChanged() {
		this.valueChanged.emit();
	}
}
