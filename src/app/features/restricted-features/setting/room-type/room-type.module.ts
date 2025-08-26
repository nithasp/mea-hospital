import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RoomTypeRoutingModule } from './room-type-routing.module';
import { RoomTypeListComponent } from './room-type-list/room-type-list.component';
import { RoomTypeComponent } from './room-type.component';
import { AddRoomTypeComponent } from './add-room-type/add-room-type.component';
import { ViewRoomTypeComponent } from './view-room-type/view-room-type.component';
import { PageLayoutsModule } from '@layout/page-layouts/page-layouts.module';
import { HeaderModule } from '@layout/header/header.module';
import { SharedScheduleMasterModule } from "../../appointment/shared/shared-schedule-master.module";
import { TranslocoModule } from "@jsverse/transloco";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { InputTextComponent } from '@ui/controls/input-text/input-text.component';
import { ButtonComponent } from '@ui/button/button.component';
import { MatDialogModule } from "@angular/material/dialog";
import { RoomTypeWrapperService } from '../core/services/wrapper/room-type-wrapper.service';
import { RoomTypeHttpService } from '../core/services/http/room-type-http.service';
import { UpdateAtInfoV2Component } from "../../../../shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { DialogComponent } from "../../../../ui/dialogs/dialog/dialog.component";
import { DrawerComponent } from "../../../../ui/drawer/drawer.component";
import { InputSlideToggleComponent } from "../../../../ui/controls/input-slide-toggle/input-slide-toggle.component";


@NgModule({
    declarations: [
        RoomTypeComponent,
        RoomTypeListComponent,
        AddRoomTypeComponent,
        ViewRoomTypeComponent,
    ],
    providers: [RoomTypeWrapperService, RoomTypeHttpService],
    imports: [
        CommonModule,
        RoomTypeRoutingModule,
        PageLayoutsModule,
        HeaderModule,
        SharedScheduleMasterModule,
        TranslocoModule,
        PageFiltersComponent,
        PageFiltersCompactComponent,
        ErrorHandlerComponent,
        GenericTableModule,
        ModalComponent,
        InputTextComponent,
        ButtonComponent,
        MatDialogModule,
        UpdateAtInfoV2Component,
        DialogComponent,
        DrawerComponent,
        InputSlideToggleComponent
    ]
})
export class RoomTypeModule { }
