import { Component, Input } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { CorpLabGroupViewModel } from "@shared/models/view/corp-lab-group.view";

@Component({
	selector: "app-lab-group-content-view",
	templateUrl: "./lab-group-content-view.component.html",
	styleUrls: ["./lab-group-content-view.component.scss"]
})
export class LabGroupContentViewComponent {
	@Input() viewModalData: CorpLabGroupViewModel;

	public labItemsColumns: any[] = [
		{
			columnLabel: this.translocoService.selectTranslate("sequence", {}, "corporateManagement"),
			valueFieldPath: ["sequence"],
			fieldId: "sequence"
		},
		{
			columnLabel: this.translocoService.selectTranslate("lab_item_id", {}, "corporateManagement"),
			valueFieldPath: ["item_id"],
			fieldId: "item_id"
		},
		{
			columnLabel: this.translocoService.selectTranslate("lab_item_name_en", {}, "corporateManagement"),
			valueFieldPath: ["item_name_english"],
			fieldId: "item_name_english"
		}
	];

	constructor(private translocoService: TranslocoService) {}
}
