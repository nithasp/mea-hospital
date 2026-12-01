import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CheckUpRoutingModule } from './check-up-routing.module';
import { TranslocoModule } from '@jsverse/transloco';


@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    CheckUpRoutingModule,
		TranslocoModule,
  ]
})
export class CheckUpModule { }
