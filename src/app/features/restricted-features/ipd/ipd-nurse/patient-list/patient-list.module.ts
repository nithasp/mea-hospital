import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PatientListRoutingModule } from './patient-list-routing.module';
import { PatientListComponent } from './patient-list.component';
import { PageLayoutsModule } from '@layout/page-layouts/page-layouts.module';
import { HeaderModule } from '@layout/header/header.module';
import { PageModule } from '@layout/page/page.module';
import { TranslocoModule } from '@jsverse/transloco';
import { BreadcrumbV2Component } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component';
import { TabLinksModule } from '@ui/tabs/tab-links/tab-links.module';
import { InnerSideMenuComponent } from '@shared/components/wrapper/inner-side-menu/inner-side-menu.component';
import { PatientListLayoutComponent } from './patient-list-layout/patient-list-layout.component';
import { IpdWrapperService } from '@shared/services/local-services/wrapper/ipd-wrapper.service.';
import { IpdHttpService } from '@shared/services/local-services/http/ipd-http.service';
import { ErrorHandlerComponent } from '@shared/components/wrapper/error-handler/error-handler.component';
import { CardComponent } from '@ui/cards/card/card.component';
import { PageFiltersComponent } from '@shared/components/wrapper/page-filters/page-filters.component';
import { PageFiltersCompactComponent } from '@shared/components/wrapper/page-filters-compact/page-filters-compact.component';
import { GenericTableModule } from '@ui/tables/generic-table/generic-table.module';
import { ButtonComponent } from '@ui/button/button.component';
import { IconComponent } from '@ui/icon/icon.component';
import { MatMenuModule } from '@angular/material/menu';
import { FiltersComboComponent } from '@shared/components/wrapper/filters-combo/filters-combo.component';
import { ChipStatusComponent } from '@ui/chips/chip-status/chip-status.component';
import { ChipSetComponent } from '@ui/chips/chip-set/chip-set.component';
import { StaffWrapperService } from '@shared/services/local-services/wrapper/staff-wrapper.service';
import { StaffHttpService } from '@shared/services/local-services/http/staff-http.service';
import { CompanyWrapperService } from '@shared/services/local-services/wrapper/company-wrapper.service';
import { CompanyHttpService } from '@shared/services/local-services/http/company-http.service';
import { WardSetupHttpService } from '@shared/services/local-services/http/ward-setup-item-http.service';
import { WardSetupWrapperService } from '@shared/services/local-services/wrapper/ward-setup-wrapper.service';
import { SelectComponent } from "@ui/controls/select/select.component";

@NgModule({
    declarations: [
        PatientListComponent,
        PatientListLayoutComponent,
    ],
    providers: [
        IpdWrapperService,
        IpdHttpService,
        StaffWrapperService,
        StaffHttpService,
        CompanyWrapperService,
        CompanyHttpService,
        WardSetupWrapperService,
        WardSetupHttpService
    ],
    imports: [
        CommonModule,
        PatientListRoutingModule,
        PageLayoutsModule,
        HeaderModule,
        PageModule,
        TranslocoModule,
        BreadcrumbV2Component,
        TabLinksModule,
        InnerSideMenuComponent,
        ErrorHandlerComponent,
        CardComponent,
        PageFiltersComponent,
        PageFiltersCompactComponent,
        GenericTableModule,
        ButtonComponent,
        IconComponent,
        MatMenuModule,
        FiltersComboComponent,
        ChipStatusComponent,
        ChipSetComponent,
        SelectComponent
    ]
})
export class PatientListModule { }
