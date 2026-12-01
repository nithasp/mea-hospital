import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatMenuModule } from "@angular/material/menu";
import { MatTooltipModule } from "@angular/material/tooltip";
import { ProfileHeaderComponent } from "@layout/profile-header/profile-header.component";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { PatientDrawerComponent } from "@shared/components/feature/patient-drawer/patient-drawer.component";
import { AgeInfoComponent } from "@shared/components/wrapper/age-info/age-info.component";
import { NoteAlertComponent } from "@shared/components/wrapper/note-alert/note-alert.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { AgePipe } from "@shared/pipes/age.pipe";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { NameTranslationPipe } from "@shared/pipes/name-translation.pipe";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";

import { ConcealPatientPipe } from "@shared/pipes/conceal-patient.pipe";

import { PatientBannerComponent } from "./patient-banner.component";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { PatientHttpService } from "@shared/services/local-services/http/patient-http.service";
import { IpdHttpService } from "@shared/services/local-services/http/ipd-http.service";
import { IpdWrapperService } from "@shared/services/local-services/wrapper/ipd-wrapper.service.";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { NoteAlertWrapperService } from "@shared/services/local-services/wrapper/note-alert-wrapper.service";
import { NoteAlertHttpService } from "@shared/services/local-services/http/note-alert-http.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { AppointmentHttpService } from "@shared/services/local-services/http/appointment-http.service";
import { PricePipe } from "@shared//pipes/format-price.pipe";

@NgModule({
	declarations: [PatientBannerComponent],
	exports: [PatientBannerComponent],
  providers: [
    { provide: TRANSLOCO_SCOPE, useValue: "shared" },
    PatientWrapperService, 
    PatientHttpService,
    IpdHttpService,
    IpdWrapperService,
    NoteAlertWrapperService,
    NoteAlertHttpService,
    AppointmentWrapperService,
    AppointmentHttpService,
    NameTranslationPipe,
  ],
	imports: [
    CommonModule,
    IconComponent,
    TextBadgeComponent,
    ProfileHeaderComponent,
    AvatarComponent,
    NameTranslationPipe,
    IsEmptyPipe,
    ButtonComponent,
    ChipSetComponent,
    CommonDatePipe,
    AgePipe,
    TranslocoModule,
    LoaderContentComponent,
    PersonComponent,
    AgeInfoComponent,
    NoteAlertComponent,
    MatMenuModule,
    PatientDrawerComponent,
    MatTooltipModule,
    ConcealPatientPipe,
    ChipStatusComponent,
    PricePipe
]
})
export class PatientBannerModule {}
