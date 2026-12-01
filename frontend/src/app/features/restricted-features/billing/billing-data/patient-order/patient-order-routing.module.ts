import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PatientOrderLayoutComponent } from './patient-order-layout/patient-order-layout.component';
import { PatientOrderModule } from 'src/app/features/restricted-features/opd/opd-patient-info/patient-order/patient-order.module';

const routes: Routes = [{
  path: "",
  component: PatientOrderLayoutComponent,
  children: [
    {
      path: "",
      loadChildren : () => import("src/app/features/restricted-features/opd/opd-patient-info/patient-order/patient-order.module").then(m => m.PatientOrderModule),
      data: {
        source_module: "procedure-service",
        preload: true
      }
    }
  ]
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PatientOrderRoutingModule { }
