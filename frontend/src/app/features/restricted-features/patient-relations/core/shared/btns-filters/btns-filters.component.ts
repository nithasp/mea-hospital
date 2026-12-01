/* eslint-disable prettier/prettier */
/* eslint-disable @angular-eslint/no-empty-lifecycle-method */
import { Component, Input } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";

@Component({
	selector: "app-btns-filters",
	templateUrl: "./btns-filters.component.html",
	styleUrls: ["./btns-filters.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "cms" }]
})
export class BtnsFiltersComponent {
	@Input() count: number = 0;
	@Input() isOpen: boolean = false;

	toggleFilter() {
		this.isOpen = !this.isOpen;
		console.log(this.isOpen);
	}
}
