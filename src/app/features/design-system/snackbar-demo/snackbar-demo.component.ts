import { of } from "rxjs";

import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { SnackbarModule } from "@ui/snackbar/snackbar.module";
import { SnackbarService } from "@ui/snackbar/snackbar.service";
import { SnackbarData } from "@ui/snackbar/snackbar.type";

@Component({
	selector: "app-snackbar-demo",
	standalone: true,
	imports: [CommonModule, BlockInfoComponent, ButtonComponent, IconComponent, SnackbarModule],
	templateUrl: "./snackbar-demo.component.html",
	styleUrls: ["./snackbar-demo.component.scss"]
})
export class SnackbarDemoComponent {
	@Input() testOne: boolean = false;

	msgShort = "Single-line snackbar";
	msgLong = "Lorem ipsum dolor, sit amet consectetur adipisicing elit. Odio eius sequi tempore, id dolores.";
	msgAlert = "The record you attempted to save was modified by another user. Please refresh the data";

	constructor(private snackbarService: SnackbarService) {}

	demoCallback() {
		console.log("Action clicked");
	}

	openSnackBar(message: string) {
		const snackbarData = new SnackbarData(message);
		this.snackbarService.open(snackbarData);
	}

	openSnackBarAction(message: string) {
		const snackbarData = new SnackbarData(message);
		snackbarData.actions = [
			{
				title$: of("Action"),
				callbackFn: this.demoCallback
			}
		];
		this.snackbarService.open(snackbarData);
	}

	openSnackBarActionRow(message: string) {
		const snackbarData = new SnackbarData(message);
		snackbarData.actionLayout = "row";
		snackbarData.actions = [
			{
				title$: of("Action"),
				callbackFn: this.demoCallback
			}
		];
		this.snackbarService.open(snackbarData);
	}

	openSnackBarStatus(message: string) {
		const snackbarData = new SnackbarData(message);
		snackbarData.status = "success";
		snackbarData.actions = [
			{
				title$: of("Action"),
				callbackFn: this.demoCallback
			}
		];
		this.snackbarService.open(snackbarData);
	}

	openSnackBarActionRowStatus(message: string) {
		const snackbarData = new SnackbarData(message);
		snackbarData.status = "success";
		snackbarData.actionLayout = "row";
		snackbarData.actions = [
			{
				title$: of("Action"),
				callbackFn: this.demoCallback
			},
			{
				title$: of("More"),
				callbackFn: this.demoCallback
			}
		];
		this.snackbarService.open(snackbarData);
	}

	openSnackBarAlert(message: string) {
		const snackbarData = new SnackbarData(message);
		snackbarData.actionLayout = "row";
		snackbarData.isAlert = true;
		snackbarData.actions = [
			{
				title$: of("Refresh"),
				callbackFn: this.demoCallback
			}
		];
		this.snackbarService.open(snackbarData);
	}
}
