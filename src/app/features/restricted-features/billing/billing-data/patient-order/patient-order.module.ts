import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PatientOrderRoutingModule } from './patient-order-routing.module';
import { PatientOrderLayoutComponent } from './patient-order-layout/patient-order-layout.component';
import { PatientReviewComponent } from '@shared/components/feature/patient-review/patient-review.component';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { OpdHttpService } from '@shared/services/local-services/http/opd-http.service';
import { StaffWrapperService } from '@shared/services/local-services/wrapper/staff-wrapper.service';
import { StaffHttpService } from '@shared/services/local-services/http/staff-http.service';
import { IconComponent } from '@ui/icon/icon.component';
import { PatientOrderSidenavComponent } from './patient-order-sidenav/patient-order-sidenav.component';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { ExpandMenuDirective } from '@shared/directives/expand-menu.directive';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { HospitalHttpService } from '@shared/services/local-services/http/hospital-http.service';
import { HospitalWrapperService } from '@shared/services/local-services/wrapper/hospital-wrapper.service';
import { HospitalClinicStateService } from '@shared/services/local-services/state/hospital-clinic-state.service';

@NgModule({
  declarations: [
    PatientOrderLayoutComponent,
    PatientOrderSidenavComponent,
  ],
  imports: [
    CommonModule,
    PatientOrderRoutingModule,
    PatientReviewComponent,
		DragDropModule,
    IconComponent,
		ExpandMenuDirective,
		TranslocoModule
  ],
  providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "opd" },
    OpdWrapperService,
    OpdHttpService,
    StaffWrapperService,
    StaffHttpService,
    HospitalWrapperService,
    HospitalHttpService,
    HospitalClinicStateService
  ]
})
export class PatientOrderModule { }
