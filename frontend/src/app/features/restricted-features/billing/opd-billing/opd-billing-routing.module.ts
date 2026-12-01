import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { BillingComponent } from "../billing.component";
import { ngxPermissionsGuard } from "ngx-permissions";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { OpdBillingLayoutComponent } from "./opd-billing-layout/opd-billing-layout.component";
import { BillingOpdListTypeEnum, OpdListTypeEnum } from "@shared/enums/listing-tab-type.enum";
import { PatientListComponent } from "./patient-list/patient-list.component";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { ViewPatientComponent } from "@shared/components/feature/patient-verify/view-patient/view-patient.component";
import { BillingModuleEnum } from "@shared/enums/billing-module.enum";

const routes: Routes = [
	{
		path: "",
		component: OpdBillingLayoutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.billing].OPD_BILLING,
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
					listingType: BillingOpdListTypeEnum.ONGOING,
					listingTileEnum: ListingTileEnum.BILLING_OPD_ONGOING_PATIENT_LIST
				}
			},
			{
				path: "ready-for-billing",
				component: PatientListComponent,
				data: {
					listingType: BillingOpdListTypeEnum.READY_FOR_BILLING,
					listingTileEnum: ListingTileEnum.BILLING_OPD_READY_FOR_BILLING_PATIENT_LIST
				}
			},
			{
				path: "completed",
				component: PatientListComponent,
				data: {
					listingType: BillingOpdListTypeEnum.COMPLETED,
					listingTileEnum: ListingTileEnum.BILLING_OPD_COMPLETE_PATIENT_LIST
				}
			}
		]
	},
	{
		path: ":patientUlid/billing-data",
		loadChildren: () => import("../billing-data/billing-data.module").then(m => m.BillingDataModule),
		data: {
			module: BillingModuleEnum.OPD_BILLING
		}
	},
	{
		path: ":patientId/view",
		component: ViewPatientComponent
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
export class OpdBillingRoutingModule {}
