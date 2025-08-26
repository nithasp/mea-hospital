import { Component, Input } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";

@Component({
	selector: "app-alert-flag-cms",
	templateUrl: "./alert-flag-cms.component.html",
	styleUrls: ["./alert-flag-cms.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "cms" }]
})
export class AlertFlagCmsComponent {
	@Input() alertType!: string;

	// eslint-disable-next-line @angular-eslint/no-empty-lifecycle-method
}
