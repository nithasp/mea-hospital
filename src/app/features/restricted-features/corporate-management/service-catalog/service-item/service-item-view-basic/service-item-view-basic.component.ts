import { Component, Input } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { formatChipset } from "@shared/functions/utility.functions";
import { CorpServiceItemViewModel } from "@shared/models/view/corp-service-item.view";

@Component({
	selector: "app-service-item-view-basic",
	templateUrl: "./service-item-view-basic.component.html",
	styleUrls: ["./service-item-view-basic.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpServiceCatalog" }]
})
export class ServiceItemViewBasicComponent {
	@Input() viewModalData: CorpServiceItemViewModel;

	public formatKeyWords(row: any) {
		return formatChipset(row.search_keyword ?? []);
	}

	public getChipDisplayCount(chipData: [] | any) {
		return chipData?.length ?? 1;
	}
}
