import { CommonModule } from "@angular/common";
import { Component, Input, OnChanges, SimpleChanges } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatFormFieldAppearance } from "@angular/material/form-field";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

import { ControlSize } from "../computed-types/controls.type";

@Component({
	selector: "app-control",
	standalone: true,
	host: { class: "app-control" },
	template: "",
	imports: [CommonModule]
})
export class BaseControlComponent extends BaseUiComponent implements OnChanges {
	@Input() appearance: MatFormFieldAppearance = "outline";
	@Input() label: string | number | boolean | null = "";
	@Input() placeholder: string | null = "";
	@Input() hint = "";
	@Input() control = new FormControl();
	@Input() classField = "";

	@Input() size: ControlSize = "md";

	@Input() isRequired = false;
	@Input() errorRequired: string = "";

	// [Used only to keep/remove bottom space (Error/Hint) of form-field]
	@Input() isSubscript: boolean = true;
	@Input() isReadOnly: boolean = false;

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["isDisabled"]) {
			const isDisabled = changes["isDisabled"].currentValue as boolean;
			if (isDisabled) {
				this.control.disable();
			} else {
				this.control.enable();
			}
		}

    if(changes["control"]) {
      if (this.isDisabled) {
				this.control.disable();
			} else {
				this.control.enable();
			}
    }
	}
}
