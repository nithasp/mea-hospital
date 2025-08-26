import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ngxPermissionsGuard } from "ngx-permissions";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { OtherSetupComponent } from "./other-setup.component";
import { UnitComponent } from "./other-setup-tab/unit/unit.component";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";
import { CategoryComponent } from "./other-setup-tab/category/category.component";
import { TabBaseComponent } from "./other-setup-tab/tab-base/tab-base.component";
import { ItemStatusComponent } from "./other-setup-tab/item-status/item-status.component";
import { CompanyTypeComponent } from "./other-setup-tab/company-type/company-type.component";
import { BusinessCategoryComponent } from "./other-setup-tab/business-category/business-category.component";
import { StockCategoryComponent } from "./other-setup-tab/stock-category/stock-category.component";
import { PurchaseTypeComponent } from "./other-setup-tab/purchase-type/purchase-type.component";
import { ProjectComponent } from "./other-setup-tab/project/project.component";
import { PoNumberComponent } from "./other-setup-tab/po-number/po-number.component";
import { CompanyRemarkComponent } from "./other-setup-tab/company-remark/company-remark.component";

const routes: Routes = [
	{
		path: "",
		component: OtherSetupComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].OTHER_STEUP,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
      {
				path: "alert-before-expire",
				component: TabBaseComponent,
        canDeactivate: [ConfirmationGuard]
			},
      {
				path: "fine-rate-per-day",
				component: TabBaseComponent,
        canDeactivate: [ConfirmationGuard]
			},
      {
				path: "vat-charge",
				component: TabBaseComponent,
        canDeactivate: [ConfirmationGuard]
			},
			{
				path: "sku-unit",
				component: UnitComponent,
				canDeactivate: [ConfirmationGuard]
			},
      {
				path: "dispensing-unit",
				component: UnitComponent,
				canDeactivate: [ConfirmationGuard]
			},
      {
				path: "category",
				component: CategoryComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: "item-status",
				component: ItemStatusComponent,
				canDeactivate: [ConfirmationGuard]
			},
      {
				path: "company-type",
				component: CompanyTypeComponent,
				canDeactivate: [ConfirmationGuard]
			},
      {
				path: "business-category",
				component: BusinessCategoryComponent,
				canDeactivate: [ConfirmationGuard]
			},
      {
				path: "company-remark",
				component: CompanyRemarkComponent,
				canDeactivate: [ConfirmationGuard]
			},
      {
				path: "stock-category",
				component: StockCategoryComponent,
				canDeactivate: [ConfirmationGuard]
			},
      {
				path: "purchase-type",
				component: PurchaseTypeComponent,
				canDeactivate: [ConfirmationGuard]
			},
      {
				path: "project",
				component: ProjectComponent,
				canDeactivate: [ConfirmationGuard]
			},
      {
				path: "po-number",
				component: PoNumberComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: "",
				pathMatch: "full",
				redirectTo: "alert-before-expire"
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
export class OtherSetupRoutingModule {}
