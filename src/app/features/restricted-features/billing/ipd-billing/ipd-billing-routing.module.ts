import { NgModule } from "@angular/core";
import { Routes, RouterModule } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { ngxPermissionsGuard } from "ngx-permissions";
import { IpdBillingLayoutComponent } from "./ipd-billing-layout/ipd-billing-layout.component";
import { PatientListComponent } from "./patient-list/patient-list.component";
import { BillingIpdListTypeEnum } from "@shared/enums/listing-tab-type.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { BillingComponent } from "../billing.component";
import { BillingModuleEnum } from "@shared/enums/billing-module.enum";

const routes: Routes = [
	{
		path: "",
		component: IpdBillingLayoutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.billing].IPD_BILLING,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "admission"
			},
			{
				path: "admission",
				component: PatientListComponent,
				data: {
					listingType: BillingIpdListTypeEnum.ADMISSION,
					listingTileEnum: ListingTileEnum.BILLING_IPD_ADMISSION_PATIENT_LIST
				}
			},
			{
				path: "discharge",
				component: PatientListComponent,
				data: {
					listingType: BillingIpdListTypeEnum.DISCHARGE,
					listingTileEnum: ListingTileEnum.BILLING_IPD_DISCHARGE_PATIENT_LIST
				}
			},
			{
				path: "completed",
				component: PatientListComponent,
				data: {
					listingType: BillingIpdListTypeEnum.COMPLETED,
					listingTileEnum: ListingTileEnum.BILLING_IPD_COMPLETED_PATIENT_LIST
				}
			}
		]
	},
	{
		path: ":patientUlid/billing-data",
		loadChildren: () => import("../billing-data/billing-data.module").then(m => m.BillingDataModule),
		data: {
			module: BillingModuleEnum.IPD_BILLING
		}
	},
	{
		path: ":patientId/view",
		loadComponent: () =>
			import("../../../../shared/components/feature/patient-verify/view-patient/view-patient.component").then(
				m => m.ViewPatientComponent
			)
	},
	{
		// for deposit local development
		path: "visit-billing",
		component: BillingComponent
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class IpdBillingRoutingModule {}
