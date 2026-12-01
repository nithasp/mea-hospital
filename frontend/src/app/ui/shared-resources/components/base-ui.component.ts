import { Subject } from "rxjs";

import { CommonModule } from "@angular/common";
import { Component, Input, OnDestroy } from "@angular/core";
import { ThemePalette } from "@angular/material/core";

@Component({
	selector: "app-base-ui",
	standalone: true,
	template: "",
	imports: [CommonModule]
})
export class BaseUiComponent implements OnDestroy {
	// [Properties common for all components]
	@Input() isDisabled: boolean = false;
	@Input() color: ThemePalette | string = "primary";

	// [Apply only to Root/most-outer element of component]
	@Input() classRoot: string = "";

	// [UI need to apply based on component]
	@Input() isLoading: boolean = false;
	@Input() spinnerDiameter: number = 16;
	@Input() elementId: string;

	classes: string[] = [];

	protected unsubscribe$ = new Subject<void>();

	ngOnDestroy() {
		this.unsubscribe$.next();
		this.unsubscribe$.complete();
	}
}
