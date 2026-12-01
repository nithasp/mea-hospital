import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PrepareBillComponent } from './prepare-bill.component';

const routes: Routes = [{ path: '', component: PrepareBillComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PrepareBillRoutingModule { }
