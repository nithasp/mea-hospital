import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { Router, RouterModule } from "@angular/router";
import { TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { HeaderModule } from "@layout/header/header.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { PageModule } from "@layout/page/page.module";
import { RequestPatientDocDialogComponent } from "@shared/components/feature/request-patient-doc-dialog/request-patient-doc-dialog.component";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DIALOG_WIDTH_LG } from "@shared/constants/utility";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";

@Component({
	selector: "app-invoice-layout",
	templateUrl: "./invoice-layout.component.html",
	styleUrls: ["./invoice-layout.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		RouterModule,
		TranslocoModule,
		ButtonComponent,
		IconComponent,
		PageLayoutsModule,
		BreadcrumbV2Component,
		PageModule,
		TabLinksModule,
		HeaderModule
	],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class InvoiceLayoutComponent {
	public toggleListUrl = [
		`/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.invoiceManagement}/pending`,
		`/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.invoiceManagement}/invoice-receipt`,
		`/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.invoiceManagement}/bad-debt`
	];

	public listingTabList: Array<{ tabName: string; icon: string; path: string }> = [
		{
			tabName: "pending",
			icon: "pending",
			path: `/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.invoiceManagement}/pending`
		},
		{
			tabName: "invoice_receipt",
			icon: "visit-billing",
			path: `/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.invoiceManagement}/invoice-receipt`
		},
		{
			tabName: "bad_debt",
			icon: "accept-payment",
			path: `/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.invoiceManagement}/bad-debt`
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
