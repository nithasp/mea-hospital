import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PatientListRoutingModule } from './patient-list-routing.module';
import { PatientListMainComponent } from './patient-list-main.component';
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { TranslocoModule } from "@jsverse/transloco";
import { CustomizeTableComponent } from "@shared/components/wrapper/customize-table/customize-table.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { PatientHttpService } from "@shared/services/local-services/http/patient-http.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { PopoverModule } from "@ui/popover/popover.module";
import { ConcealPatientPipe } from "@shared/pipes/conceal-patient.pipe";
import { NoteAlertComponent } from "@shared/components/wrapper/note-alert/note-alert.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { AgeInfoComponent } from "@shared/components/wrapper/age-info/age-info.component";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { CommonDateTimePipe } from "@shared/pipes/common-date-time.pipe";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { PatientReviewWrapperService } from '@shared/services/local-services/wrapper/patient-review-wrapper.service';
import { PatientReviewHttpService } from '@shared/services/local-services/http/patient-review-http.service';

@NgModule({
  declarations: [
    PatientListMainComponent
  ],
  providers: [
		PatientWrapperService,
		PatientHttpService,
    PatientReviewWrapperService,
    PatientReviewHttpService
	],
  imports: [
    CommonModule,
    PatientListRoutingModule,
    HeaderModule,
    PageModule,
    PageLayoutsModule,
    BreadcrumbComponent,
    TranslocoModule,
    CustomizeTableComponent,
    CardComponent,
    PersonComponent,
    ButtonComponent,
    IconComponent,
    IsEmptyPipe,
    PopoverModule,
    ConcealPatientPipe,
    NoteAlertComponent,
    PageFiltersComponent,
    PageFiltersCompactComponent,
    TextBadgeComponent,
    AgeInfoComponent,
    CommonDatePipe,
    CommonDateTimePipe,
    ChipSetComponent
  ]
})
export class PatientListModule { }
