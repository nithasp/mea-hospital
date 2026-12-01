import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { VitalSignsComponent } from './vital-signs.component';
import { ConfirmationGuard } from '@shared/guards/confirmation.guard';

const routes: Routes = [{ path: '', component: VitalSignsComponent,canDeactivate: [ConfirmationGuard] }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class VitalSingRoutingModule { }
