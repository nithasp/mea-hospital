import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatSlideToggleChange, MatSlideToggleModule } from "@angular/material/slide-toggle";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";

@Component({
	selector: "app-input-slide-toggle",
	standalone: true,
	imports: [CommonModule, MatSlideToggleModule, ReactiveFormsModule],
	templateUrl: "./input-slide-toggle.component.html",
	styleUrls: ["./input-slide-toggle.component.scss"]
})
export class InputSlideToggleComponent extends BaseControlComponent implements OnChanges {
	@Input() title: string = "";
	@Input() isChecked: boolean = false;
	@Input() isDisable: boolean = false;
	@Input() isToggleGray: boolean = false;
	@Input() isWiderToggle: boolean = false;
	@Input() isTitle: boolean = true;
	@Input() labelPosition: "before" | "after" = "after";
	@Input() isComplex: boolean = false;
	@Input() complexlabelLeft: string = "Yes";
	@Input() complexlabelRight: string = "No";
  @Input() labelClass: string = "";
  
	@Output() toggleChange: EventEmitter<MatSlideToggleChange> = new EventEmitter<MatSlideToggleChange>();

	onChange(event: MatSlideToggleChange) {
		this.toggleChange.emit(event);
	}

	constructor() {
		super();
	}

	// TODO: In the future, replace the usage of the "isDisable" input with "isDisabled" across the application. For now, override ngOnChanges to handle "isDisable".
	override ngOnChanges(changes: SimpleChanges): void {
		super.ngOnChanges(changes);

		if (changes["isDisable"]) {
			const isDisabled = changes["isDisable"].currentValue as boolean;
			if (isDisabled) {
				this.control.disable();
			} else {
				this.control.enable();
			}
		}
	}
}
