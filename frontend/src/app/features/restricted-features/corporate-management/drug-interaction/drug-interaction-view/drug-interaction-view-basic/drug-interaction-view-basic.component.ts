import { Component, Input } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";

@Component({
	selector: "app-drug-interaction-view-basic",
	templateUrl: "./drug-interaction-view-basic.component.html",
	styleUrls: ["./drug-interaction-view-basic.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpDrugInteraction" }]
})
export class DrugInteractionViewBasicComponent {
	@Input() viewModalData: any;
}
