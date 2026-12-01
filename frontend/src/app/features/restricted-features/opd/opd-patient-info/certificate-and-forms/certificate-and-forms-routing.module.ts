import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { CertificateAndFormsComponent } from "./certificate-and-forms.component";

const routes: Routes = [
	{
		path: "",
		component: CertificateAndFormsComponent
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class CertificateAndFormsRoutingModule {}
