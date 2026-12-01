import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";

@Component({
	selector: "app-checkboxes",
	standalone: true,
	imports: [CommonModule, BlockInfoComponent, InputCheckboxComponent],
	templateUrl: "./checkboxes-demo.component.html",
	styleUrls: ["./checkboxes-demo.component.scss"]
})
export class CheckboxesDemoComponent {}
