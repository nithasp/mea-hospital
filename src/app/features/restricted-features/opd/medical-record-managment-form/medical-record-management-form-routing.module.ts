import { MedicalRecordManagementFormComponent } from "src/app/features/restricted-features/opd/medical-record-managment-form/medical-record-management-form.component";
import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
const routes: Routes = [
	{
		path: "",
		component: MedicalRecordManagementFormComponent
	}
];
@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class MedicalRecordManagementFormRoutingModule {}
