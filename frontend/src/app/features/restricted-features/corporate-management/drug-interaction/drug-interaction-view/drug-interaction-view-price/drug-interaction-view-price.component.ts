import { Component, Input } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-drug-interaction-view-price",
	templateUrl: "./drug-interaction-view-price.component.html",
	styleUrls: ["./drug-interaction-view-price.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpDrugInteraction" }]
})
export class DrugInteractionViewPriceComponent extends BaseComponent {
	@Input() viewModalData: any;
	columns: any = [];
	columnSup: any = [];
	public statusEnum = StatusEnum;
}
