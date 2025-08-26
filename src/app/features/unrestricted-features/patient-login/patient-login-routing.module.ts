import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { PatientLoginLayoutComponent } from "./patient-login-layout/patient-login-layout.component";
import { LoginComponent } from "./login/login.component";
import { LoginViewComponent } from "./login-view/login-view.component";
import { ConsentViewComponent } from "./consent-view/consent-view.component";

const routes: Routes = [
	{
		path: "",
		component: PatientLoginLayoutComponent,
		children: [
			{
				path: "",
				pathMatch: "full",
				component: LoginComponent,
				data: {
					isLoginForm: true
				}
			},
			{
				path: "view",
				pathMatch: "full",
				component: LoginViewComponent,
				data: {
					isLoginView: true
				}
			},
			{
				path: "consent-view",
				pathMatch: "full",
				component: ConsentViewComponent,
				data: {
					isConsentView: true
				}
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class PatientLoginRoutingModule {}
