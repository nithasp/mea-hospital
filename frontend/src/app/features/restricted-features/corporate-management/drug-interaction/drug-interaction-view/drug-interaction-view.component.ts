import { Component, EventEmitter, Output, ViewChild } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-drug-interaction-view",
	templateUrl: "./drug-interaction-view.component.html",
	styleUrls: ["./drug-interaction-view.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpDrugInteraction" }]
})
export class DrugInteractionViewComponent {
	@Output() drawerActionButtons: EventEmitter<{ actionType: string; viewModalData: any }> = new EventEmitter<{
		actionType: string;
		viewModalData: any;
	}>();

	@ViewChild("viewDrawer") viewDrawer: DrawerComponent;

	public statusEnum = StatusEnum;
	public viewModalData: any;
	public showEdit: boolean = true;
	public showDelete: boolean = false;
  public dateTimeFormat =DATETIME_DISPLAY_FORMAT;

	public toggleDrawer() {
		this.viewDrawer.toggle();
	}

	public actionButtonEvent(type: string) {
		this.drawerActionButtons.emit({ actionType: type, viewModalData: this.viewModalData });
	}
}
