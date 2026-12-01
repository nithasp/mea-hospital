import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { SUB_MENU_ROUTES } from "@shared/constants/menu-routes";

import { DeviceComponent } from "./device/device.component";
import { DocumentSignerComponent } from "./document-signer/document-signer.component";
import { HospitalInformationComponent } from "./hospital-information/hospital-information.component";
import { HospitalTypeComponent } from "./hospital-type/hospital-type.component";
import { MedicalRightsComponent } from "./medical-rights/medical-rights.component";
import { MedicalTreatmentRightsComponent } from "./medical-treatment-rights/medical-treatment-rights.component";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: SUB_MENU_ROUTES.hospitalInformation
	},
	{
		path: SUB_MENU_ROUTES.hospitalInformation,
		component: HospitalInformationComponent
	},
	{
		path: SUB_MENU_ROUTES.hospitalType,
		component: HospitalTypeComponent
	},
	{
		path: SUB_MENU_ROUTES.device,
		component: DeviceComponent
	},
	{
		path: SUB_MENU_ROUTES.medicalRights,
		component: MedicalRightsComponent
	},
	{
		path: SUB_MENU_ROUTES.medicalTreatmentRights,
		component: MedicalTreatmentRightsComponent
	},
	{
		path: SUB_MENU_ROUTES.documentSigner,
		component: DocumentSignerComponent
	},
	{
		path: SUB_MENU_ROUTES.holiday,
		loadChildren: () => import("../setting/holiday/holiday.module").then(m => m.HolidayModule)
	},
	{
		path: SUB_MENU_ROUTES.timeoutConfiguration,
		loadChildren: () =>
			import("../setting/time-configuration/time-configuration.module").then(m => m.TimeConfigurationModule)
	},
	{
		path: "announcement",
		loadChildren: () => import("./announcement/announcement.module").then(m => m.AnnouncementModule)
	},
	{
		path: "**",
		redirectTo: SUB_MENU_ROUTES.hospitalInformation
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class SettingRoutingModule {}
