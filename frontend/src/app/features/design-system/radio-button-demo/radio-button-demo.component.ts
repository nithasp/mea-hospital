import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";

@Component({
	selector: "app-radio-button-demo",
	standalone: true,
	imports: [CommonModule, BlockInfoComponent, InputRadioComponent],
	templateUrl: "./radio-button-demo.component.html",
	styleUrls: ["./radio-button-demo.component.scss"]
})
export class RadioButtonDemoComponent {
	genderData = [
		{
			value: "male",
			label: "Male",
			checked: true
		},
		{
			value: "female",
			label: "Female",
			checked: false
		}
	];

	data = [
		{
			value: "",
			label: "",
			checked: false
		}
	];
}
