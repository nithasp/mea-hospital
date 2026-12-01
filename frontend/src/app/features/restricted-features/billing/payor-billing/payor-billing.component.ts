import { Component } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { Router } from "@angular/router";
import { RequestPatientDocDialogComponent } from "@shared/components/feature/request-patient-doc-dialog/request-patient-doc-dialog.component";
import { DIALOG_WIDTH_LG } from "@shared/constants/utility";

@Component({
	selector: "app-payor-billing",
	templateUrl: "./payor-billing.component.html",
	styleUrl: "./payor-billing.component.scss"
})
export class PayorBillingComponent {
	public toggleListUrl = [
		"/billing/payor-billing/opd-payor/ongoing",
		"/billing/payor-billing/opd-payor/ready-for-billing",
		"/billing/payor-billing/ipd-payor/admit",
		"/billing/payor-billing/ipd-payor/discharge"
	];

	public listingTabList: Array<{ tabName: string; icon: string; path: string[] }> = [
		{
			tabName: "opd",
			icon: "patient-verify",
			path: ["/billing/payor-billing/opd-payor/ongoing", "/billing/payor-billing/opd-payor/ready-for-billing"]
		},
		{
			tabName: "ipd",
			icon: "ward-bed",
			path: ["/billing/payor-billing/ipd-payor/admit", "/billing/payor-billing/ipd-payor/discharge"]
		}
	];

	constructor(public router: Router,	private matDialog: MatDialog,) {}
  openMedicalRecordRequestDialog() {
		this.matDialog.open(RequestPatientDocDialogComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH_LG
		});
	}
}
