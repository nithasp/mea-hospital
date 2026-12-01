import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ScheduleMasterRoutingModule } from './schedule-master-routing.module';
import { ScheduleMasterLayoutComponent } from './schedule-master-layout/schedule-master-layout.component';
import { PageLayoutsModule } from '@layout/page-layouts/page-layouts.module';
import { HeaderModule } from '@layout/header/header.module';
import { PageModule } from '@layout/page/page.module';
import { TranslocoModule } from '@jsverse/transloco';
import { BreadcrumbV2Component } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component';
import { InputTextComponent } from '@ui/controls/input-text/input-text.component';
import { TabLinksModule } from '@ui/tabs/tab-links/tab-links.module';
import { InnerSideMenuComponent } from '@shared/components/wrapper/inner-side-menu/inner-side-menu.component';
import { OffDutyDialogComponent } from './shared/off-duty-dialog/off-duty-dialog.component';
import { OnDutyDialogComponent } from './shared/on-duty-dialog/on-duty-dialog.component';
import { ButtonComponent } from "@ui/button/button.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { FlagComponent } from "@ui/flag/flag.component";


@NgModule({
    declarations: [
        ScheduleMasterLayoutComponent,
    ],
    imports: [
        CommonModule,
        ScheduleMasterRoutingModule,
        PageLayoutsModule,
        HeaderModule,
        PageModule,
        TranslocoModule,
        BreadcrumbV2Component,
        InputTextComponent,
        TabLinksModule,
        InnerSideMenuComponent,
        ButtonComponent,
        DialogComponent,
        InputDateComponent,
        ChipSetComponent,
        InputSlideToggleComponent,
        InputTimeComponent,
        InputTextareaComponent,
        FlagComponent,
        OffDutyDialogComponent,
        OnDutyDialogComponent,
    ]
})
export class ScheduleMasterModule { }
