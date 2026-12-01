import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MedicalPackageItemComponent } from './medical-package-item.component';
import { ngxPermissionsGuard } from 'ngx-permissions';
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from '@shared/constants/menu-routes';
import { MedicalPackageListComponent } from './medical-package-list/medical-package-list.component';
import { ConfirmationGuard } from '@shared/guards/confirmation.guard';
import { MedicalPackageCreateComponent } from './medical-package-create/medical-package-create.component';
import { MedicalPackagePricingComponent } from './medical-package-pricing/medical-package-pricing.component';

const routes: Routes = [
	{
		path: "",
		component: MedicalPackageItemComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_MEDICAL_PACKAGE_CATALOG
		},
		children: [
			{
				path: "",
				component: MedicalPackageListComponent
			},
			{
				path: "create",
				component: MedicalPackageCreateComponent,
        canDeactivate: [ConfirmationGuard],
		data: {
			source_module: 'medical-code' 
		}
			},
      {
        path: "pricing",
        component: MedicalPackagePricingComponent,
        canDeactivate: [ConfirmationGuard]
      },
      {
        path: "pricing/:id",
        component: MedicalPackagePricingComponent,
        canDeactivate: [ConfirmationGuard]
      },
      {
				path: "edit/:id",
				component: MedicalPackageCreateComponent,
        canDeactivate: [ConfirmationGuard]
			},
			
		]
	}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MedicalPackageItemRoutingModule { }
