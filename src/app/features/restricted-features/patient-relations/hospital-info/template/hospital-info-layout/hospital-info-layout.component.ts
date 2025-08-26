/* eslint-disable @angular-eslint/no-output-on-prefix */
/* eslint-disable @angular-eslint/component-selector */

import { Component, EventEmitter, Input, Output } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";

@Component({
	selector: "hospital-info-layout",
	templateUrl: "./hospital-info-layout.component.html",
	styleUrls: ["./hospital-info-layout.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "cms" }]
})
export class HospitalInfoLayoutComponent {
	@Input() lastUpdatedDate: string | null;
	@Input() isLoading: boolean;
	@Output() onSave: EventEmitter<void> = new EventEmitter();
}
