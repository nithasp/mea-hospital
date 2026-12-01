import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EquipmentRoutingModule } from './equipment-routing.module';
import { EquipmentComponent } from './equipment.component';
import { EquipmentListComponent } from './equipment-list/equipment-list.component';

import { PageModule } from '@layout/page/page.module';
import { PatientBannerModule } from '@shared/components/feature/patient-banner/patient-banner.module';
import { PageLayoutsModule } from '@layout/page-layouts/page-layouts.module';
import { HeaderModule } from '@layout/header/header.module';
import { BreadcrumbV2Component } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component';
import { SubHeaderComponent } from '@layout/sub-header/sub-header.component';
import { TranslocoModule } from '@jsverse/transloco';
import { ErrorHandlerComponent } from '@shared/components/wrapper/error-handler/error-handler.component';
import { CardComponent } from "@ui/cards/card/card.component";
import { TabLinksModule } from '@ui/tabs/tab-links/tab-links.module';
import { PageFiltersComponent } from '@shared/components/wrapper/page-filters/page-filters.component';
import { PageFiltersCompactComponent } from '@shared/components/wrapper/page-filters-compact/page-filters-compact.component';
import { GenericTableModule } from '@ui/tables/generic-table/generic-table.module';
import { ButtonComponent } from '@ui/button/button.component';
import { IconComponent } from '@ui/icon/icon.component';
import { MatMenuModule } from '@angular/material/menu';

@NgModule({
  declarations: [
    EquipmentComponent,
    EquipmentListComponent
  ],
  imports: [
    CommonModule,
    EquipmentRoutingModule,
    PageModule,
    PatientBannerModule,
    PageLayoutsModule,
    HeaderModule,
    BreadcrumbV2Component,
    SubHeaderComponent,
    TranslocoModule,
    ErrorHandlerComponent,
    CardComponent,
    TabLinksModule,
    PageFiltersComponent,
    PageFiltersCompactComponent,
    GenericTableModule,
    ButtonComponent,
    IconComponent,
    MatMenuModule,
  ]
})
export class EquipmentModule { }
