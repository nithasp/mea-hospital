import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { IpdPharmacyRoutingModule } from './ipd-pharmacy-routing.module';
import { PharmacyLayoutComponent } from './pharmacy-layout/pharmacy-layout.component';
import { CardComponent } from "@ui/cards/card/card.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { PageLayoutsModule } from "../../../../layout/page-layouts/page-layouts.module";
import { HeaderModule } from "../../../../layout/header/header.module";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { PageModule } from "@layout/page/page.module";
import { PatientBannerModule } from "@shared/components/feature/patient-banner/patient-banner.module";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { PatientListComponent } from './patient-list/patient-list.component';
import { PatientOrderWrapperService } from '@shared/services/local-services/wrapper/patient-order-wrapper.service';
import { PatientOrderHttpService } from '@shared/services/local-services/http/patient-order-http.service';
import { TranslocoModule } from '@jsverse/transloco';
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { InputDateComponent } from '@ui/controls/input-date/input-date.component';
import { IPDPharmacyHttpService } from '@shared/services/local-services/http/ipd-pharmacy-http.service';
import { IPDPharmacyWrapperService } from '@shared/services/local-services/wrapper/ipd-pharmacy-wrapper.service';
import { NoteAlertWrapperService } from '@shared/services/local-services/wrapper/note-alert-wrapper.service';
import { NoteAlertHttpService } from '@shared/services/local-services/http/note-alert-http.service';
import { AppointmentWrapperService } from '@shared/services/local-services/wrapper/appointment-wrapper.service';
import { AppointmentHttpService } from '@shared/services/local-services/http/appointment-http.service';
import { GenerateOrderDialogComponent } from './generate-order-dialog/generate-order-dialog.component';
import { DialogComponent } from "../../../../ui/dialogs/dialog/dialog.component";
import { PayerTypeSharedModule } from "../../payer-type/shared/payer-type-shared.module";
import { ChipSetComponent } from "../../../../ui/chips/chip-set/chip-set.component";

@NgModule({
  providers: [
    PatientOrderWrapperService,
    PatientOrderHttpService,
    IPDPharmacyHttpService,
    IPDPharmacyWrapperService,
    NoteAlertWrapperService,
    NoteAlertHttpService,
    AppointmentWrapperService,
    AppointmentHttpService,
  ],
  declarations: [
    PharmacyLayoutComponent,
    PatientListComponent,
    GenerateOrderDialogComponent
  ],
  imports: [
    CommonModule,
    IpdPharmacyRoutingModule,
    CardComponent,
    PageFiltersComponent,
    SelectComponent,
    ButtonComponent,
    IconComponent,
    PageLayoutsModule,
    HeaderModule,
    BreadcrumbComponent,
    IsEmptyPipe,
    PageModule,
    PatientBannerModule,
    BlockEmptyComponent,
    TranslocoModule,
    GenericTableModule,
    InputDateComponent,
    DialogComponent,
    PayerTypeSharedModule,
    ChipSetComponent
]
})
export class IpdPharmacyModule { }
