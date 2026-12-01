import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { CatalogPharmacyMasterComponent } from "./catalog-pharmacy-master.component";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";

import { StrengthDispensingUnitComponent } from "./strength-dispensing-unit/strength-dispensing-unit.component";
import { CategoryTableFormComponent } from "../shared/category-table-form/category-table-form.component";
import { DosageFormComponent } from "./dosage-form/dosage-form.component";
import { DrugFamilyComponent } from "./drug-family/drug-family.component";
import { DrugTypeComponent } from "./drug-type/drug-type.component";
import { PrescriptionCodeComponent } from "./prescription-code/prescription-code.component";
import { DrugSeverityComponent } from "./drug-severity/drug-severity.component";
import { PrescriptionValueComponent } from "./prescription-value/prescription-value.component";
import { RouteComponent } from "./prescription-value/route/route.component";
import { FrequencyComponent } from "./prescription-value/frequency/frequency.component";
import { IntakeComponent } from "./prescription-value/intake/intake.component";

const routes: Routes = [
	{
		path: "",
		component: CatalogPharmacyMasterComponent,
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CATALOG_MASTER,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "unit",
				component: StrengthDispensingUnitComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: "dosage-form",
				component: DosageFormComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: "category",
				component: CategoryTableFormComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: "drug-family",
				component: DrugFamilyComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: "drug-type",
				component: DrugTypeComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: "prescription-value",
				component: PrescriptionValueComponent,
				canDeactivate: [ConfirmationGuard],
				children: [
					{
						path: "route",
						component: RouteComponent,
						canDeactivate: [ConfirmationGuard]
					},
					{
						path: "frequency",
						component: FrequencyComponent,
						canDeactivate: [ConfirmationGuard]
					},
					{
						path: "intake",
						component: IntakeComponent,
						canDeactivate: [ConfirmationGuard]
					},
					{
						path: "**",
						redirectTo: "route"
					},
					{
						path: "",
						pathMatch: "full",
						redirectTo: "route"
					}
				]
			},
			{
				path: "prescription-code",
				component: PrescriptionCodeComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: "drug-severity",
				component: DrugSeverityComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: "**",
				redirectTo: "unit"
			},
			{
				path: "",
				pathMatch: "full",
				redirectTo: "strength-dispensing-unit"
			}
		]
	},
	{
		path: "**",
		redirectTo: "corporate-management/catalog"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
	providers: [ConfirmationGuard]
})
export class CatalogPharmacyMasterRoutingModule {}
