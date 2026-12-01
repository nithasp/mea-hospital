import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonToggleComponent } from "@ui/button-toggle/button-toggle.component";
import { IToggleGroup } from "@ui/button-toggle/button-toggle.interfaces";

@Component({
	selector: "app-button-toggle-demo",
	standalone: true,
	imports: [CommonModule, BlockInfoComponent, ButtonToggleComponent],
	templateUrl: "./button-toggle-demo.component.html",
	styleUrls: ["./button-toggle-demo.component.scss"]
})
export class ButtonToggleDemoComponent {
	data: IToggleGroup[] = [
		{
			id: 1,
			icon: "align-right"
		},
		{
			id: 2,
			icon: "align-center"
		},
		{
			id: 3,
			icon: "align-left"
		}
	];

	queueData: IToggleGroup[] = [
		{
			id: 1,
			value: "1"
		},
		{
			id: 2,
			value: "2"
		},
		{
			id: 3,
			value: "3"
		},
		{
			id: 4,
			value: "4"
		},
		{
			id: 5,
			value: "5"
		},
		{
			id: 6,
			value: "6"
		},
		{
			id: 7,
			value: "7"
		},
		{
			id: 8,
			value: "8"
		}
	];
}
