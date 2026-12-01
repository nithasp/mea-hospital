import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";

import { DownloadedReportsComponent } from "./downloaded-reports/downloaded-reports.component";
import { ReportViewComponent } from "./report-view/report-view.component";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: SUB_MENU_ROUTES.reportRegistration
	},
	{
		path: SUB_MENU_ROUTES.reportDownloadedReports,
		component: DownloadedReportsComponent,
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.report].DOWNLOADED_REPORTS,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: SUB_MENU_ROUTES.reportRegistration,
		component: ReportViewComponent,
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.report].REGISTRATION,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: SUB_MENU_ROUTES.reportAppointment,
		component: ReportViewComponent,
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.report].APPOINTMENT,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: SUB_MENU_ROUTES.reportOpdIpd,
		component: ReportViewComponent,
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.report].OPD_IPD,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: SUB_MENU_ROUTES.reportADT,
		component: ReportViewComponent,
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.report].ADT,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "**",
		redirectTo: SUB_MENU_ROUTES.reportRegistration
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class ReportRoutingModule {}
