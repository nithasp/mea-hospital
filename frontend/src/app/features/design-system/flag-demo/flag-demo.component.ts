import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { StackedFlagComponent } from "@ui/flag/stacked-flag/stacked-flag.component";
import { IFlag } from "@ui/shared-resources/interfaces/IFlag";

@Component({
	selector: "app-flag-demo",
	standalone: true,
	imports: [CommonModule, BlockInfoComponent, FlagComponent, StackedFlagComponent],
	templateUrl: "./flag-demo.component.html",
	styleUrls: ["./flag-demo.component.scss"]
})
export class FlagDemoComponent {
	public flagItems: IFlag[] = [
		{
			id: 1,
			title: "Flag One",
			isClosable: true
		},
		{
			id: 2,
			title: "Flag Two"
		},
		{
			id: 3,
			title: "Flag Three",
			status: "info"
		},
		{
			id: 4,
			title: "Flag Four",
			status: "error"
		},
		{
			id: 5,
			title: "Flag Five",
			status: "success",
			icon: "check-light"
		},
		{
			id: 6,
			title: "Flag Six"
		},
		{
			id: 7,
			title: "Flag Seven"
		},
		{
			id: 8,
			title: "Flag Eight"
		}
	];
}
