import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, Output } from "@angular/core";
import { MatButtonToggleChange, MatButtonToggleModule } from "@angular/material/button-toggle";
import { IconComponent } from "@ui/icon/icon.component";
import { IconSize } from "@ui/icon/icon.type";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

import { IToggleGroup } from "./button-toggle.interfaces";

@Component({
	selector: "app-button-toggle",
	standalone: true,
	imports: [CommonModule, MatButtonToggleModule, IconComponent],
	templateUrl: "./button-toggle.component.html",
	styleUrls: ["./button-toggle.component.scss"]
})
export class ButtonToggleComponent extends BaseUiComponent {
	@Input() isMultiple: boolean = true;
	@Input() isIcon: boolean = false;
	@Input() iconSize: IconSize | string = "xs";
	@Input() isQueue: boolean = false;
	@Input() toggleList: IToggleGroup[] = [];
	@Input() showCheckedIcon: boolean = true;

	@Output() selectionChanged: EventEmitter<string> = new EventEmitter<string>();

	valueChange(event: MatButtonToggleChange) {
		this.selectionChanged.emit(event.value);
	}
}
