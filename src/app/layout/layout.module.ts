import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { RouterModule } from "@angular/router";
import { PatientDrawerComponent } from "@shared/components/feature/patient-drawer/patient-drawer.component";
import { ManageFormsDrawerComponent } from "@shared/components/wrapper/manage-forms/manage-forms-drawer/manage-forms-drawer.component";

import { CompanySetupModule } from "../features/restricted-features/corp-setup/company-setup/company-setup.module";

import { FooterModule } from "./footer/footer.module";
import { SidenavModule } from "./sidenav/sidenav.module";
import { LayoutComponent } from "./layout.component";

@NgModule({
	declarations: [LayoutComponent],
	exports: [],
	imports: [
		CommonModule,
		RouterModule,
		SidenavModule,
		FooterModule,
		CompanySetupModule,
		PatientDrawerComponent,
		ManageFormsDrawerComponent
	]
})
export class LayoutModule {}
