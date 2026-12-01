import { Component } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";

@Component({
	selector: "app-lab-item",
	templateUrl: "./lab-item.component.html",
	styleUrls: ["./lab-item.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }]
})
export class LabItemComponent {}
