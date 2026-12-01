import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ORRequestComponent } from './orrequest.component';
import { ConfirmationGuard } from '@shared/guards/confirmation.guard';
const routes: Routes = [
  {
    path: "",
    component: ORRequestComponent,
    canDeactivate: [ConfirmationGuard],
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class OrrequestRoutingModule { }
