import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ReturnMedicationComponent } from "./return-medication.component";
import { MedicationDataPipe } from "./medication-data.pipe";

const routes: Routes = [{ path: "", component: ReturnMedicationComponent }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class ReturnMedicationRoutingModule {}
