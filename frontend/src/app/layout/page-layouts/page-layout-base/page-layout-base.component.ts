import { ChangeDetectionStrategy, Component } from "@angular/core";

@Component({
	selector: "app-page-layout-base",
	templateUrl: "./page-layout-base.component.html",
	styleUrls: ["./page-layout-base.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class PageLayoutBaseComponent {}
