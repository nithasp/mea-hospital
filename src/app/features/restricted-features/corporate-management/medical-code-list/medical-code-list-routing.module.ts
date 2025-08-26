import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { MedicalCodeComponent } from "./medical-code/medical-code.component";
import { MedicalFormPageComponent } from "./medical-form-page/medical-form-page.component";
import { MedicalCodeListComponent } from "./medical-code-list.component";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		component: MedicalCodeListComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].MEDICAL_CODE_LIST
		}
	},
	{
		path: "medical-code/:id",
		component: MedicalCodeComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].MEDICAL_CODE
		}
	},
	{
		path: "medical-code/create/:id",
		component: MedicalFormPageComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].MEDICAL_CODE
		}
	},
	{
		path: "medical-code/edit/:id/:childId",
		component: MedicalFormPageComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].MEDICAL_CODE
		}
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class MedicalCodeListRoutingModule {}
