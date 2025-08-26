import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { PharmacyItemCreateLayoutComponent } from "./pharmacy-item-create-layout/pharmacy-item-create-layout.component";
import { PharmacyAuthorizedPatientListComponent } from "./pharmacy-item-permission-control/pharmacy-authorized-patient-list/pharmacy-authorized-patient-list.component";
import { PharmacyAuthorizedUserListComponent } from "./pharmacy-item-permission-control/pharmacy-authorized-user-list/pharmacy-authorized-user-list.component";
import { PharmacyItemPermissionControlComponent } from "./pharmacy-item-permission-control/pharmacy-item-permission-control.component";
import { PharmacyItemPricingComponent } from "./pharmacy-item-pricing/pharmacy-item-pricing.component";
import { PharmacyItemCreateComponent } from "./pharmacy-item-create.component";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";

const routes: Routes = [
	{
		path: "",
		component: PharmacyItemCreateLayoutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_PHARMACY_CATALOG,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "",
				component: PharmacyItemCreateComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: "pricing",
				component: PharmacyItemPricingComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: "permission-control",
				component: PharmacyItemPermissionControlComponent,
				children: [
					{
						path: ":permissionId/users",
						component: PharmacyAuthorizedUserListComponent
					},
					{
						path: ":permissionId/patients",
						component: PharmacyAuthorizedPatientListComponent
					}
				]
			},
			{
				path: "**",
				redirectTo: ""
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
export class PharmacyItemCreateRoutingModule {}
