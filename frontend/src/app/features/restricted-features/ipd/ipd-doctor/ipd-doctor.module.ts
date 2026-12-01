import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { IpdDoctorRoutingModule } from './ipd-doctor-routing.module';
import { MedicalRecordRequestModule } from '@shared/components/feature/request-patient-doc-dialog/medical-record-request.module';
import { HospitalWrapperService } from '@shared/services/local-services/wrapper/hospital-wrapper.service';
import { HospitalHttpService } from '@shared/services/local-services/http/hospital-http.service';
import { HospitalClinicStateService } from '@shared/services/local-services/state/hospital-clinic-state.service';


@NgModule({
  declarations: [],
  providers: [
    HospitalHttpService,
    HospitalWrapperService,
    HospitalClinicStateService
  ],
  imports: [
    CommonModule,
    IpdDoctorRoutingModule,
    MedicalRecordRequestModule
  ]
})
export class IpdDoctorModule { }
