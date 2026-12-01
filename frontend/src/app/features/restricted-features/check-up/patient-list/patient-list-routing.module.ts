import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { PatientListComponent } from "./patient-list.component";
import { ngxPermissionsGuard } from "ngx-permissions";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { PatientListLayoutComponent } from "./patient-list-layout/patient-list-layout.component";
import { CheckUpPatientListTypeEnum } from "@shared/enums/listing-tab-type.enum";
import { OpdStaffType } from "@shared/enums/opd-staff.type";

const routes: Routes = [
	{
		path: "",
		component: PatientListLayoutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.checkUp].PATIENT_LIST,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "prepared-checklist"
			},
			{
				path: "prepared-checklist",
				component: PatientListComponent,
				data: {
					listingType: CheckUpPatientListTypeEnum.PREPARED_CHECKLIST
				}
			},
			{
				path: "pending",
				component: PatientListComponent,
				data: {
					listingType: CheckUpPatientListTypeEnum.PENDING
				}
			},
			{
				path: "in-progress",
				component: PatientListComponent,
				data: {
					listingType: CheckUpPatientListTypeEnum.IN_PROGRESS
				}
			},
			{
				path: "waiting-complete",
				component: PatientListComponent,
				data: {
					listingType: CheckUpPatientListTypeEnum.WAITING_COMPLETE
				}
			},
			{
				path: "completed",
				component: PatientListComponent,
				data: {
					listingType: CheckUpPatientListTypeEnum.COMPLETED
				}
			}
		]
	},
	{
		path: ":patientId",
		loadChildren: () => import("../../opd/opd-patient-info/opd-patient-info.module").then(m => m.OpdPatientInfoModule),
		data: {
			tabName: OpdStaffType.NURSE
		}
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class PatientListRoutingModule {}
