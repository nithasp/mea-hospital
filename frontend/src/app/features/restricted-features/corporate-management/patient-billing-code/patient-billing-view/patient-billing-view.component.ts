import { Component, EventEmitter, Output, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-patient-billing-view",
	templateUrl: "./patient-billing-view.component.html",
	styleUrls: ["./patient-billing-view.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPatientBillingCode" }]
})
export class PatientBillingViewComponent {
	@Output() drawerActionButtons: EventEmitter<{ actionType: string; viewModalData: any }> = new EventEmitter<{
		actionType: string;
		viewModalData: any;
	}>();

	@ViewChild("viewDrawer") viewDrawer: DrawerComponent;
	constructor(private router: Router) {}

	public statusEnum = StatusEnum;
	public viewModalData: any;
	public showEdit: boolean = true;
	public showDelete: boolean = false;

	public toggleDrawer() {
		this.viewDrawer.toggle();
	}

	public actionButtonEvent(type: string) {
		// this.drawerActionButtons.emit({ actionType: type, viewModalData: this.viewModalData });
    if(type === "edit"){
      this.router.navigateByUrl(`/corporate-management/patient-billing-code/update/${this.viewModalData.id}`);
    }
	}
}
