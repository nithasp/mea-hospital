import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NameTranslationPipe } from "@shared/pipes/name-translation.pipe";
import { PatientReviewRoutingModule } from './patient-review-routing.module';
import { TranslocoModule } from "@jsverse/transloco";

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    PatientReviewRoutingModule,
    TranslocoModule
  ],
	providers: [
    NameTranslationPipe
  ]
})
export class PatientReviewModule { }
