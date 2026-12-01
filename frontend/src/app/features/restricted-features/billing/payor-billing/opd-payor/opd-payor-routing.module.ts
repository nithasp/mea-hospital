import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { OpdPayorLayoutComponent } from "./opd-payor-layout/opd-payor-layout.component";
import { ngxPermissionsGuard } from "ngx-permissions";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { PatientListComponent } from "./patient-list/patient-list.component";
import { PayorBillingOpdListTypeEnum } from "@shared/enums/listing-tab-type.enum";

const routes: Routes = [
	{
		path: "",
		component: OpdPayorLayoutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.billing].PAYOR_BILLING,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "ongoing"
			},
			{
				path: "ongoing",
				component: PatientListComponent,
				data: {
					listingType: PayorBillingOpdListTypeEnum.ONGOING
				}
			},
			{
				path: "ready-for-billing",
				component: PatientListComponent,
				data: {
					listingType: PayorBillingOpdListTypeEnum.READY_FOR_BILLING
				}
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class OpdPayorRoutingModule {}
