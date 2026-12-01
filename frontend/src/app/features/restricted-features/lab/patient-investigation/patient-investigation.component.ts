/* eslint-disable @angular-eslint/no-empty-lifecycle-method */
import { ChangeDetectorRef, Component, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";

import { CheckedInComponent } from "./checked-in/checked-in.component";
import { ProcessComponent } from "./process/process.component";

@Component({
	selector: "app-patient-investigation",
	templateUrl: "./patient-investigation.component.html",
	styleUrls: ["./patient-investigation.component.scss"]
})
export class PatientInvestigationComponent extends BaseComponent {
	@ViewChild("cardActions") set cardActionsTemplate(content: TemplateRef<any>) {
		this.cardActionTemplateRef = content;
		this.setActionTemplate();
	}

	constructor(private cdRef: ChangeDetectorRef, public dialog: MatDialog) {
		super();
	}

	cardActionTemplateRef: TemplateRef<any>;
	componentRef: CheckedInComponent | ProcessComponent;
	listingTabs = [
		{
			tabName: "Pending",
			icon: "patient-history",
			path: "checkedin"
		},
		{
			tabName: "In Progress",
			icon: "placeholder",
			path: "process"
		}
	];

	private setActionTemplate() {
		if (!this.componentRef || !this.cardActionTemplateRef) {
			return;
		}
		if (this.componentRef instanceof CheckedInComponent || this.componentRef instanceof ProcessComponent) {
			return;
		}
		this.cdRef.detectChanges();
	}

	activateRouteHandler(event: any) {
		this.componentRef = event;
		this.setActionTemplate();
	}
}
