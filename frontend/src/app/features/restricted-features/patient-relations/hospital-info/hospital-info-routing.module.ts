/* eslint-disable prettier/prettier */
import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { AboutUsComponent } from "./about-us/about-us.component";
import { ContactUsComponent } from "./contact-us/contact-us.component";
import { EmergencyNumberComponent } from "./emergency-number/emergency-number.component";
import { FaqComponent } from "./faq/faq.component";
import { HowToUseComponent } from "./how-to-use/how-to-use.component";
import { EditServiceComponent } from "./services/edit-service/edit-service.component";
import { ServicesComponent } from "./services/services.component";
import { HospitalInfoComponent } from "./hospital-info.component";

const routes: Routes = [
	{ path: "", redirectTo: "tabs", pathMatch: "full" },
	{
		path: "tabs",
		component: HospitalInfoComponent,
		children: [
			{ path: "", redirectTo: "aboutus", pathMatch: "full" },
			{ path: "aboutus", component: AboutUsComponent, data: { title: "Hospital Information" } },
			{ path: "service", component: ServicesComponent, data: { title: "Service" } },
			{ path: "emergency-number", component: EmergencyNumberComponent, data: { title: "Emergency Number" } },
			{ path: "contact-us", component: ContactUsComponent, data: { title: "Contact Information" } },
			{ path: "faq", component: FaqComponent, data: { title: "FAQ" } },
			{ path: "how-to-use", component: HowToUseComponent, data: { title: "How to use" } }
		]
	},
	{ path: "tabs/service/addservice", component: EditServiceComponent },
	{ path: "tabs/service/edited/:id", component: EditServiceComponent },
	{
		path: "**",
		redirectTo: "aboutus"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class HospitalInfoRoutingModule {
}
