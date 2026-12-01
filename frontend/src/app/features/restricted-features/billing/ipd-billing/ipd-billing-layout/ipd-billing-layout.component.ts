import { ChangeDetectionStrategy, Component } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { RequestPatientDocDialogComponent } from "@shared/components/feature/request-patient-doc-dialog/request-patient-doc-dialog.component";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DIALOG_WIDTH_LG } from "@shared/constants/utility";

@Component({
	selector: "app-ipd-billing-layout",
	templateUrl: "./ipd-billing-layout.component.html",
	styleUrls: ["./ipd-billing-layout.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class IpdBillingLayoutComponent {
	public toggleListUrl = [
		`/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.ipdBilling}/admission`,
		`/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.ipdBilling}/discharge`,
		`/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.ipdBilling}/completed`
	];

	public listingTabList: Array<{ tabName: string; icon: string; path: string }> = [
		{
			tabName: "admission",
			icon: "verify",
			path: `/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.ipdBilling}/admission`
		},
		{
			tabName: "discharge",
			icon: "doctor",
			path: `/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.ipdBilling}/discharge`
		},
		{
			tabName: "completed",
			icon: "completed-queue",
			path: `/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.ipdBilling}/completed`
		}
	];

	constructor(protected router: Router, private _translocoService: TranslocoService, private _matDialog: MatDialog) {}

	protected openMedicalRecordRequestDialog() {
		this._matDialog.open(RequestPatientDocDialogComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH_LG
		});
	}
}
