import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { MedicalRecordActiveRequestsComponent } from "./medical-record-active-requests/medical-record-active-requests.component";
import { MedicalRecordAllRecordsComponent } from "./medical-record-all-records/medical-record-all-records.component";
import { MedicalRecordCompleteRecordsComponent } from "./medical-record-complete-records/medical-record-complete-records.component";
import { MedicalRecordMgmtComponent } from "./medical-record-mgmt.component";

const routes: Routes = [
	{
		path: "",
		component: MedicalRecordMgmtComponent,
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "all-records"
			},
			{
				path: "all-records",
				component: MedicalRecordAllRecordsComponent,
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.registration].MEDICAL_RECORD_MGMT
				}
			},
			{
				path: "active-requests",
				component: MedicalRecordActiveRequestsComponent,
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.registration].MEDICAL_RECORD_MGMT
				}
			},
			{
				path: "complete-requests",
				component: MedicalRecordCompleteRecordsComponent,
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.registration].MEDICAL_RECORD_MGMT
				}
			}
		]
	},
	{
		path: "**",
		redirectTo: ""
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class MedicalRecordMgmtRoutingModule {}
