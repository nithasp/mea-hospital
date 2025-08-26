/* eslint-disable @angular-eslint/no-empty-lifecycle-method */
import { ChangeDetectorRef, Component, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";

import { AllPatientComponent } from "./all-patient/all-patient.component";
import { ProcessComponent } from "./process/process.component";

@Component({
	selector: "app-patient-investigation",
	templateUrl: "./patient-investigation.component.html",
	styleUrls: ["./patient-investigation.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "layout" }]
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
	componentRef: AllPatientComponent | ProcessComponent;
	listingTabs = [
		{
			tabName: "Pending",
			icon: "pending",
			path: "checkedin"
		},
		{
			tabName: "In Progress",
			icon: "order-pending",
			path: "process"
		}
	];

	private setActionTemplate() {
		if (!this.componentRef || !this.cardActionTemplateRef) {
			return;
		}
		if (this.componentRef instanceof AllPatientComponent || true) {
			return;
		}
		this.cdRef.detectChanges();
	}

	activateRouteHandler(event: any) {
		this.componentRef = event;
		this.setActionTemplate();
	}
}
