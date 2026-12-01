import { Observable } from "rxjs";

import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, TemplateRef } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatCheckboxChange, MatCheckboxModule } from "@angular/material/checkbox";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";

@Component({
	selector: "app-input-checkbox",
	standalone: true,
	imports: [CommonModule, MatCheckboxModule, ReactiveFormsModule, FormsModule],
	templateUrl: "./input-checkbox.component.html",
	styleUrls: ["./input-checkbox.component.scss"]
})
export class InputCheckboxComponent extends BaseControlComponent implements OnInit, OnChanges {
	@Input() isChecked: boolean = false;
	@Input() isIndeterminate: boolean = false;
	@Input() classLabel: string;
	@Input() contentTemplateRef: TemplateRef<any>;
	@Input() labelTemplateRef: TemplateRef<any>;
	@Input() isReset: boolean = false;
	@Input() isEdit: boolean = false;
	@Input() displayValue$?: Observable<string>;
  @Input() isCheckBoxHidden: boolean = false;

	@Output() selectionChanged = new EventEmitter<boolean>();

	ngOnInit() {
		this.setDefaultSelection();
	}

	override ngOnChanges(changes: SimpleChanges) {
		if (changes["isReset"] && !changes["isReset"].firstChange) {
			this.resetCheckbox();
		}
		if (changes["isEdit"] && !changes["isEdit"].firstChange) {
			this.resetCheckbox(false);
		}
	}

	selectionChangedHandler(event: MatCheckboxChange) {
		this.selectionChanged.emit(event.checked);
	}

	private setDefaultSelection() {
		if (this.isChecked) {
			this.control.patchValue(true);
		}
	}

	private resetCheckbox(isResetControl = true) {
		this.isChecked = false;
		if (isResetControl) {
			this.control.patchValue(this.isChecked);
		}
	}
}
