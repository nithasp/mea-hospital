import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MedicalPackageCatalogLayoutComponent } from './medical-package-catalog-layout/medical-package-catalog-layout.component';
import { ngxPermissionsGuard } from 'ngx-permissions';
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from '@shared/constants/menu-routes';

const routes: Routes = [
  {
		path: "",
		component: MedicalPackageCatalogLayoutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_MEDICAL_PACKAGE_CATALOG,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "package-item"
			},
			{
				path: "package-item",
				loadChildren: () => import("./medical-package-item/medical-package-item.module").then(m => m.MedicalPackageItemModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_MEDICAL_PACKAGE_CATALOG
				}
			}
		]
	},
	{
		path: "**",
		redirectTo: "package-item"
	}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MedicalPackageCatalogRoutingModule { }
