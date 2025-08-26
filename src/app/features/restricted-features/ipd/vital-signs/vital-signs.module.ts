import { ChartModule } from "angular-highcharts";

import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { TranslocoModule } from "@jsverse/transloco";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";
import { FormatDateTimePipe } from "@shared/pipes/format-date-time.pipe";
import { VitalSignsHttpService } from "@shared/services/local-services/http/vital-signs-http.service";
import { VitalSignsWrapperService } from "@shared/services/local-services/wrapper/vital-signs-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";

import { AccordionModule } from "../../../../ui/accordion/accordion.module";

import { AddEditEventModalComponent } from "./vital-sign-chart/add-edit-event-modal/add-edit-event-modal.component";
import { AddEditVitalSignsModalComponent } from "./vital-sign-chart/add-edit-vital-signs-modal/add-edit-vital-signs-modal.component";
import { VitalSignChartComponent } from "./vital-sign-chart/vital-sign-chart.component";
import { VitalSignIntakeTableComponent } from "./vital-sign-intake-table/vital-sign-intake-table.component";
import { VitalSignOutputTableComponent } from "./vital-sign-output-table/vital-sign-output-table.component";
import { VitalSignTableComponent } from "./vital-sign-table/vital-sign-table.component";
import { SquareBmiPipe } from "./vital-sign-urine-table/square-bmi-pipe-format.pipe";
import { SquarePipe } from "./vital-sign-urine-table/square-pipe-format.pipe";
import { VitalSignUrineTableComponent } from "./vital-sign-urine-table/vital-sign-urine-table.component";
import { VitalSignsComponent } from "./vital-signs.component";
import { VitalSingRoutingModule } from "./vital-signs-routing.module";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";

@NgModule({
    declarations: [
        VitalSignsComponent,
        VitalSignChartComponent,
        AddEditEventModalComponent,
        AddEditVitalSignsModalComponent,
        VitalSignTableComponent,
        VitalSignUrineTableComponent,
        VitalSignIntakeTableComponent,
        VitalSignOutputTableComponent,
        SquarePipe,
        SquareBmiPipe
    ],
    providers: [VitalSignsWrapperService, VitalSignsHttpService, ConfirmationGuard],
    imports: [
        CommonModule,
        VitalSingRoutingModule,
        BlockInfoComponent,
        LoaderContentComponent,
        TranslocoModule,
        ChartModule,
        ButtonComponent,
        IconComponent,
        MatMenuModule,
        FormatDateTimePipe,
        DialogComponent,
        ReactiveFormsModule,
        MatDialogModule,
        SelectComponent,
        InputTextComponent,
        AccordionModule,
        IsEmptyPipe
    ]
})
export class VitalSignsModule {}
