import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SupplierManagementRoutingModule } from './supplier-management-routing.module';
import { TranslocoModule } from '@jsverse/transloco';
import { PageLayoutsModule } from '@layout/page-layouts/page-layouts.module';
import { PageModule } from '@layout/page/page.module';
import { HeaderModule } from '@layout/header/header.module';
import { ErrorHandlerComponent } from '@shared/components/wrapper/error-handler/error-handler.component';
import { BreadcrumbV2Component } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component';
import { LoaderContentComponent } from '@ui/loaders/loader-content/loader-content.component';
import { TabLinksModule } from '@ui/tabs/tab-links/tab-links.module';
import { InnerSideMenuComponent } from '@shared/components/wrapper/inner-side-menu/inner-side-menu.component';
import { SupplierListHelper } from './supplier/supplier-list/supplier-list.helper';
import { ContactPersonComponent } from './shared/contact-person/contact-person.component';
import { ContactPersonListComponent } from './shared/contact-person-list/contact-person-list.component';
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { CardComponent } from "@ui/cards/card/card.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { MatMenuModule } from '@angular/material/menu';


@NgModule({
  declarations: [
    
  ],
  imports: [
    CommonModule,
    SupplierManagementRoutingModule,
    TranslocoModule,
    PageLayoutsModule,
    PageModule,
    HeaderModule,
    ErrorHandlerComponent,
    BreadcrumbV2Component,
    LoaderContentComponent,
    TabLinksModule,
    InnerSideMenuComponent,
    ContactPersonComponent,
    ContactPersonListComponent,
    ChipComponent,
    GenericTableModule,
    CardComponent,
    BlockInfoComponent,
    ButtonComponent,
    IconComponent,
    MatMenuModule
],
})
export class SupplierManagementModule { }
