import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PharmacyComponent } from './pharmacy.component';
import { AllergyComponent } from './patient-medical-conditions/allergy/allergy.component';
import { VitalSignComponent } from './patient-medical-conditions/vital-sign/vital-sign.component';
import { DiagnosisComponent } from './patient-medical-conditions/diagnosis/diagnosis.component';

const routes: Routes = [
  { 
    path: '', 
    component: PharmacyComponent,

    children: [
      {
				path: "",
        pathMatch: "full",
				redirectTo: "allergy",
			},
      {
        path: 'allergy', 
        component: AllergyComponent
      },
      {
        path: 'vital-sign', 
        component: VitalSignComponent
      },
      {
        path: 'diagnosis', 
        component: DiagnosisComponent
      },
    ]
 }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PharmacyRoutingModule { }
