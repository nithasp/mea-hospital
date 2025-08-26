import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { IpdPayorLayoutComponent } from "./ipd-payor-layout/ipd-payor-layout.component";
import { ngxPermissionsGuard } from "ngx-permissions";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { PatientListComponent } from "./patient-list/patient-list.component";
import { PayorBillingIpdListTypeEnum } from "@shared/enums/listing-tab-type.enum";

const routes: Routes = [
	{
		path: "",
		component: IpdPayorLayoutComponent,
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
				redirectTo: "admit"
			},
			{
				path: "admit",
				component: PatientListComponent,
				data: {
					listingType: PayorBillingIpdListTypeEnum.ADMISSION
				}
			},
			{
				path: "discharge",
				component: PatientListComponent,
				data: {
					listingType: PayorBillingIpdListTypeEnum.DISCHARGE
				}
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class IpdPayorRoutingModule {}
