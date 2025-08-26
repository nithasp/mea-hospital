import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { IpdPatientDataRoutingModule } from './ipd-patient-data-routing.module';
import { IpdPatientDataComponent } from './ipd-patient-data.component';

import { PageLayoutsModule } from '@layout/page-layouts/page-layouts.module';
import { SubHeaderComponent } from '@layout/sub-header/sub-header.component';
import { TranslocoModule } from '@jsverse/transloco';
import { PatientBannerModule } from '@shared/components/feature/patient-banner/patient-banner.module';
import { PatientReviewComponent } from '@shared/components/feature/patient-review/patient-review.component';
import { IpdWrapperService } from '@shared/services/local-services/wrapper/ipd-wrapper.service.';
import { IpdHttpService } from '@shared/services/local-services/http/ipd-http.service';
import { NoteAlertWrapperService } from '@shared/services/local-services/wrapper/note-alert-wrapper.service';
import { NoteAlertHttpService } from '@shared/services/local-services/http/note-alert-http.service';
import { AppointmentWrapperService } from '@shared/services/local-services/wrapper/appointment-wrapper.service';
import { AppointmentHttpService } from '@shared/services/local-services/http/appointment-http.service';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { OpdHttpService } from '@shared/services/local-services/http/opd-http.service';
import { StaffWrapperService } from '@shared/services/local-services/wrapper/staff-wrapper.service';
import { StaffHttpService } from '@shared/services/local-services/http/staff-http.service';
import { PageModule } from '@layout/page/page.module';
import { SidemenuComponent } from './sidemenu/sidemenu.component';
import { ButtonComponent } from '@ui/button/button.component';
import { IconComponent } from '@ui/icon/icon.component';
import { SelectComponent } from '@ui/controls/select/select.component';
import { CdkDrag, CdkDragHandle, CdkDropList } from "@angular/cdk/drag-drop";
import { ExpandMenuDirective } from '@shared/directives/expand-menu.directive';
import { TopbarComponent } from './topbar/topbar.component';
import { LoaderComponent } from '@ui/loaders/loader/loader.component';
import { IsEmptyPipe } from '@shared/pipes/is-empty.pipe';
import { InputTimeComponent } from '@ui/controls/input-time/input-time.component';
import { ConfirmationGuard } from '@shared/guards/confirmation.guard';
import { LabXRayService } from '@shared/services/local-services/http/lab-x-ray.service';
import { LabXRayWrapperService } from '@shared/services/local-services/wrapper/lab-x-ray-wrapper.service';
import { HospitalWrapperService } from '@shared/services/local-services/wrapper/hospital-wrapper.service';
import { HospitalHttpService } from '@shared/services/local-services/http/hospital-http.service';
import { HospitalClinicStateService } from '@shared/services/local-services/state/hospital-clinic-state.service';
import { PatientManagementWrapperService } from '@shared/services/local-services/wrapper/patient-management-wrapper.service';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { PatientManagementHttpService } from '@shared/services/local-services/http/patient-management-http.service';

@NgModule({
  declarations: [
    IpdPatientDataComponent,
    SidemenuComponent,
    TopbarComponent,
  ],
  providers: [
    IpdWrapperService,
    IpdHttpService,
    NoteAlertWrapperService,
		NoteAlertHttpService,
    AppointmentWrapperService,
		AppointmentHttpService,
    OpdWrapperService,
		OpdHttpService,
    StaffWrapperService,
		StaffHttpService,
		ConfirmationGuard,
		LabXRayService,
		LabXRayWrapperService,
		HospitalHttpService,
		HospitalClinicStateService,
		HospitalWrapperService,
    PatientManagementWrapperService,
		SharedWrapperService,
    UtilityService,
    PatientManagementHttpService,
  ],
  imports: [
    CommonModule,
    IpdPatientDataRoutingModule,
    PageLayoutsModule ,
    PageModule,
    SubHeaderComponent,
    TranslocoModule,
    PatientBannerModule,
    PatientReviewComponent,
    ButtonComponent,
    IconComponent,
    CdkDropList,
		CdkDrag,
		CdkDragHandle,
    ExpandMenuDirective,
    SelectComponent,
    LoaderComponent,
    IsEmptyPipe,
    InputTimeComponent
  ]
})
export class IpdPatientDataModule { }
