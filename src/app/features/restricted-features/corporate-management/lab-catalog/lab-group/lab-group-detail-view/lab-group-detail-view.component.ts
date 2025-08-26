import { Component, EventEmitter, Output, ViewChild } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { IPatientCondition } from "@shared/models/interfaces/http/IPatientCondition";
import { CorpLabGroupViewModel } from "@shared/models/view/corp-lab-group.view";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { Observable } from "rxjs";

@Component({
	selector: "app-lab-group-detail-view",
	templateUrl: "./lab-group-detail-view.component.html",
	styleUrls: ["./lab-group-detail-view.component.scss"]
})
export class LabGroupDetailViewComponent {
	@ViewChild("labGroupDrawer") labGroupDrawer: DrawerComponent;
	@Output() drawerActionButtons: EventEmitter<{ actionType: string; viewModalData: CorpLabGroupViewModel }> =
		new EventEmitter<{ actionType: string; viewModalData: CorpLabGroupViewModel }>();

	constructor(private translocoService: TranslocoService) {}

	public statusEnum = StatusEnum;
	public viewModalData: CorpLabGroupViewModel;
	public showEdit: boolean = true;
	public showDelete: boolean = false;

	public menuTabList: Array<{ title: Observable<string>; link: string }> = [
		{
			title: this.translocoService.selectTranslate("lab_group", {}, "corporateManagement"),
			link: "/corporate-management/lab-catalog/lab-group"
		}
		// {
		// 	title: this.translocoService.selectTranslate("pricing", {}, "corporateManagement"),
		// 	link: "corporate-management/lab-catalog/pricing"
		// },
		// {
		// 	title: this.translocoService.selectTranslate("permission_control", {}, "corporateManagement"),
		// 	link: "corporate-management/lab-catalog/permission_control"
		// }
	];

	public labItemsColumns: any[] = [
		{
			columnLabel: this.translocoService.selectTranslate("sequence", {}, "corporateManagement"),
			valueFieldPath: ["sequence"],
			fieldId: "sequence"
		},
		{
			columnLabel: this.translocoService.selectTranslate("lab_item", {}, "corporateManagement"),
			valueFieldPath: ["item_name_english"],
			fieldId: "item_name_english"
		}
	];

	public toggleDrawer() {
		this.labGroupDrawer.toggle();
	}

	public actionButtonEvent(type: string) {
		this.drawerActionButtons.emit({ actionType: type, viewModalData: this.viewModalData });
	}
}
