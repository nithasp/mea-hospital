import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EmarRoutingModule } from './emar-routing.module';
import { EmarComponent } from './emar.component';
import { PageModule } from '@layout/page/page.module';
import { TranslocoModule } from '@jsverse/transloco';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CardComponent } from '@ui/cards/card/card.component';
import { ButtonComponent } from '@ui/button/button.component';
import { IconComponent } from '@ui/icon/icon.component';
import { ChipComponent } from '@ui/chips/chip/chip.component';
import { GenericTableModule } from '@ui/tables/generic-table/generic-table.module';
import { ChipSetComponent } from '@ui/chips/chip-set/chip-set.component';
import { BlockInfoComponent } from '@ui/blocks/block-info/block-info.component';
import { InputDayMonthYearComponent } from '@ui/controls/input-day-month-year/input-day-month-year.component';
import { LoaderContentComponent } from '@ui/loaders/loader-content/loader-content.component';
import { EmarListComponent } from './emar-list/emar-list.component';
import { PatientOrderWrapperService } from '@shared/services/local-services/wrapper/patient-order-wrapper.service';
import { PatientOrderHttpService } from '@shared/services/local-services/http/patient-order-http.service';
import { UpdateAtInfoV2Component } from "../../../../../shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { MedicationAdministrationDialogComponent } from './medication-administration-dialog/medication-administration-dialog.component';
import { DialogComponent } from "../../../../../ui/dialogs/dialog/dialog.component";
import { TextInfoComponent } from "../../../../../ui/text/text-info/text-info.component";
import { SelectComponent } from "../../../../../ui/controls/select/select.component";
import { InputTextareaComponent } from "../../../../../ui/controls/input-textarea/input-textarea.component";
import { InputCheckboxComponent } from "../../../../../ui/controls/input-checkbox/input-checkbox.component";
import { ChipStatusComponent } from "../../../../../ui/chips/chip-status/chip-status.component";
import { FlagComponent } from "../../../../../ui/flag/flag.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { PopoverModule } from "../../../../../ui/popover/popover.module";
import { FormatOrderTypeStatusPipe } from '@shared/pipes/patient-order/format-order-type-status.pipe';
import { FormatDateTimePipe } from "../../../../../shared/pipes/format-date-time.pipe";


@NgModule({
  declarations: [
    EmarComponent,
    EmarListComponent,
    MedicationAdministrationDialogComponent
  ],
  imports: [
    CommonModule,
    EmarRoutingModule,
    PageModule,
    TranslocoModule,
    FormsModule,
    ReactiveFormsModule,
    CardComponent,
    ButtonComponent,
    IconComponent,
    ChipComponent,
    GenericTableModule,
    ChipSetComponent,
    BlockInfoComponent,
    InputDayMonthYearComponent,
    LoaderContentComponent,
    UpdateAtInfoV2Component,
    DialogComponent,
    TextInfoComponent,
    SelectComponent,
    InputTextareaComponent,
    InputCheckboxComponent,
    ChipStatusComponent,
    FlagComponent,
    InputDateComponent,
    InputTimeComponent,
    PopoverModule,
    FormatOrderTypeStatusPipe,
    FormatDateTimePipe
],
  providers:[PatientOrderWrapperService,PatientOrderHttpService]
})
export class EmarModule { }
