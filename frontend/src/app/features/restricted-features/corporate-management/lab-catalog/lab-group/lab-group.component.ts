import { Component } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";

@Component({
	selector: "app-lab-group",
	templateUrl: "./lab-group.component.html",
	styleUrls: ["./lab-group.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }]
})
export class LabGroupComponent {}
