import { CorpCatalogMasterViewModel } from "@shared/models/view/corp-catalog-master.view";
import { Component, EventEmitter, Output, ViewChild } from "@angular/core";
import { DrawerComponent } from "@ui/drawer/drawer.component";

@Component({
	selector: "app-view-drawer",
	templateUrl: "./view-drawer.component.html",
	styleUrls: ["./view-drawer.component.scss"]
})
export class ViewDrawerComponent {
	@ViewChild("radiologyMasterViewDrawer") radiologyMasterViewDrawer: DrawerComponent;
	@Output() drawerActionButtons: EventEmitter<{
		actionType: string;
		viewModalData: CorpCatalogMasterViewModel;
	}> = new EventEmitter<{ actionType: string; viewModalData: CorpCatalogMasterViewModel }>();

	public viewModalData: CorpCatalogMasterViewModel;
	public showEdit: boolean = true;
	public showDelete: boolean = false;

	public toggleDrawer() {
		this.radiologyMasterViewDrawer.toggle();
	}

	public actionButtonEvent(type: string) {
		this.drawerActionButtons.emit({ actionType: type, viewModalData: this.viewModalData });
	}
}
