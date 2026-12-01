import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { OpdPharmacyRoutingModule } from './opd-pharmacy-routing.module';
import { OpdPharmacyLayoutComponent } from './opd-pharmacy-layout/opd-pharmacy-layout.component';
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PatientListComponent } from './patient-list/patient-list.component';
import { PatientListLayoutComponent } from './patient-list/patient-list-layout/patient-list-layout.component';
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { TranslocoModule } from "@jsverse/transloco";
import { SelectComponent } from "@ui/controls/select/select.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BlockInfoDetailComponent } from "@ui/blocks/block-info-detail/block-info-detail.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { PatientBannerModule } from "@shared/components/feature/patient-banner/patient-banner.module";
import { NoteAlertWrapperService } from '@shared/services/local-services/wrapper/note-alert-wrapper.service';
import { NoteAlertHttpService } from '@shared/services/local-services/http/note-alert-http.service';
import { AppointmentWrapperService } from '@shared/services/local-services/wrapper/appointment-wrapper.service';
import { AppointmentHttpService } from '@shared/services/local-services/http/appointment-http.service';
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { OpdPharmacyWrapperService } from '@shared/services/local-services/wrapper/opd-pharmacy-wrapper.service';
import { OpdPharmacyHttpService } from '@shared/services/local-services/http/opd-pharmacy-http.service';
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { PatientOrderHttpService } from '@shared/services/local-services/http/patient-order-http.service';
import { PatientOrderWrapperService } from '@shared/services/local-services/wrapper/patient-order-wrapper.service';
import { BlockEmptyComponent } from '@ui/blocks/block-empty/block-empty.component';

@NgModule({
  providers:[
        NoteAlertWrapperService,
        NoteAlertHttpService,
        AppointmentWrapperService,
        AppointmentHttpService,
        OpdPharmacyWrapperService,
        OpdPharmacyHttpService,
		    PatientOrderWrapperService,
        PatientOrderHttpService,
        OpdPharmacyHttpService
  ],
  declarations: [
        OpdPharmacyLayoutComponent,
        PatientListComponent,
        PatientListLayoutComponent
  ],
  imports: [
        CommonModule,
        OpdPharmacyRoutingModule,
        PageLayoutsModule,
        HeaderModule,
        PageModule,
        BreadcrumbComponent,
        ButtonComponent,
        IconComponent,
        SubHeaderComponent,
        TranslocoModule,
        SelectComponent,
        ErrorHandlerComponent,
        CardComponent,
        BlockInfoComponent,
        BlockInfoDetailComponent,
        IsEmptyPipe,
        PatientBannerModule,
        PageFiltersComponent,
        InputDateComponent,
        GenericTableModule,
				BlockEmptyComponent
    ]
})
export class OpdPharmacyModule { }
