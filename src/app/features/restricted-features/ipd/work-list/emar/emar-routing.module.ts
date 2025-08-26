import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EmarComponent } from './emar.component';

const routes: Routes = [{ path: '', component: EmarComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EmarRoutingModule { }
