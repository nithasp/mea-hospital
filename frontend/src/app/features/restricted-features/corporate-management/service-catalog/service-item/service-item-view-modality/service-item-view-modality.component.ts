import { Component, Input } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { CorpServiceItemViewModel } from "@shared/models/view/corp-service-item.view";

@Component({
	selector: "app-service-item-view-modality",
	templateUrl: "./service-item-view-modality.component.html",
	styleUrls: ["./service-item-view-modality.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpServiceCatalog" }]
})
export class ServiceItemViewModalityComponent {
	@Input() viewModalData: CorpServiceItemViewModel;
}
