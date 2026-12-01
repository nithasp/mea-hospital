import { Component, EventEmitter, Output, ViewChild } from "@angular/core";
import { MedicalCodeParentViewModel } from "@shared/models/view/medical-code-parent.view";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-medical-code-parent-view",
	templateUrl: "./medical-code-parent-view.component.html",
	styleUrls: ["./medical-code-parent-view.component.scss"]
})
export class MedicalCodeParentViewComponent {
	@ViewChild("medicalCodeDrawer") medicalCodeDrawer: DrawerComponent;
	@Output() drawerActionButtons: EventEmitter<{
		actionType: string;
		viewModalData: MedicalCodeParentViewModel;
	}> = new EventEmitter<{ actionType: string; viewModalData: MedicalCodeParentViewModel }>();

	public statusEnum = StatusEnum;
	public viewModalData: MedicalCodeParentViewModel;
	public showDelete: boolean = false;
	public showEdit: boolean = true;

	public toggleDrawer() {
		this.medicalCodeDrawer.toggle();
	}

	public actionButtonEvent(type: string) {
		this.drawerActionButtons.emit({ actionType: type, viewModalData: this.viewModalData });
	}
}
