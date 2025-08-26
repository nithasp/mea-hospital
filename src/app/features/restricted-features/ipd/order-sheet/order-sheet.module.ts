import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { OrderSheetRoutingModule } from './order-sheet-routing.module';
import { OrderSheetComponent } from './order-sheet.component';
import { BlockInfoComponent } from '@ui/blocks/block-info/block-info.component';
import { LoaderContentComponent } from '@ui/loaders/loader-content/loader-content.component';
import { IconComponent } from '@ui/icon/icon.component';
import { TabComponent } from '@ui/tabs/tab/tab.component';
import { ButtonComponent } from '@ui/button/button.component';
import { TextInfoComponent } from '@ui/text/text-info/text-info.component';
import { SelectComponent } from '@ui/controls/select/select.component';
import { InputTimeComponent } from '@ui/controls/input-time/input-time.component';
import { InputDateComponent } from '@ui/controls/input-date/input-date.component';
import { InputTextareaComponent } from '@ui/controls/input-textarea/input-textarea.component';
import { InputCheckboxComponent } from '@ui/controls/input-checkbox/input-checkbox.component';
import { PatientOrderModule } from '../../opd/opd-patient-info/patient-order/patient-order.module';
import { CardComponent } from '@ui/cards/card/card.component';
import { TranslocoModule } from '@jsverse/transloco';
import { AccordionModule } from '@ui/accordion/accordion.module';
import { PatientOrderHttpService } from '@shared/services/local-services/http/patient-order-http.service';
import { PatientOrderWrapperService } from '@shared/services/local-services/wrapper/patient-order-wrapper.service';
import { StaffHttpService } from '@shared/services/local-services/http/staff-http.service';
import { StaffWrapperService } from '@shared/services/local-services/wrapper/staff-wrapper.service';
import { PlacedOrdersSheetComponent } from './placed-orders-sheet/placed-orders-sheet.component';
import { DateNavigatorComponent } from '@shared/components/feature/date-navigator/date-navigator.component';
import { GenericTableModule } from '@ui/tables/generic-table/generic-table.module';
import { RadiologyOrderSheetComponent } from './placed-orders-sheet/individual-order-types/radiology-order-sheet/radiology-order-sheet.component';
import { MedicationOrderSheetComponent } from './placed-orders-sheet/individual-order-types/medication-order-sheet/medication-order-sheet.component';
import { LabOrderSheetComponent } from './placed-orders-sheet/individual-order-types/lab-order-sheet/lab-order-sheet.component';
import { SupplyOrderSheetComponent } from './placed-orders-sheet/individual-order-types/supply-order-sheet/supply-order-sheet.component';
import { ProcedureOrderSheetComponent } from './placed-orders-sheet/individual-order-types/procedure-order-sheet/procedure-order-sheet.component';
import { CustomOrderSheetComponent } from './placed-orders-sheet/individual-order-types/custom-order-sheet/custom-order-sheet.component';
import { NutritionOrderSheetComponent } from './placed-orders-sheet/individual-order-types/nutrition-order-sheet/nutrition-order-sheet.component';
import { ChipSetComponent } from '@ui/chips/chip-set/chip-set.component';
import { TextBadgeComponent } from '@ui/text/text-badge/text-badge.component';
import { PlacedOrdersSheetEditComponent } from './placed-orders-sheet/placed-orders-sheet-edit/placed-orders-sheet-edit.component';
import { DateOnlyPipe } from './date-only.pipe';
import { TimeOnlyPipe } from './time-only.pipe';
import { PopoverModule } from '@ui/popover/popover.module';
import { FormatDateTimePipe } from "../../../../shared/pipes/format-date-time.pipe";
import { TranslateDataPipe } from "../../../../shared/pipes/translate-data.pipe";


@NgModule({
  declarations: [
    OrderSheetComponent,
    PlacedOrdersSheetComponent,
    RadiologyOrderSheetComponent,
    MedicationOrderSheetComponent,
    LabOrderSheetComponent,
    SupplyOrderSheetComponent,
    ProcedureOrderSheetComponent,
    CustomOrderSheetComponent,
    NutritionOrderSheetComponent,
    PlacedOrdersSheetEditComponent,
    DateOnlyPipe,
    TimeOnlyPipe,
  ],
  providers:[
    PatientOrderHttpService,
		PatientOrderWrapperService,
    StaffHttpService,
		StaffWrapperService,
  ],
  imports: [
    CommonModule,
    OrderSheetRoutingModule,
    TranslocoModule,
    PatientOrderModule,
    BlockInfoComponent,
    LoaderContentComponent,
    IconComponent,
    TabComponent,
    ButtonComponent,
    TextInfoComponent,
    CardComponent,
    SelectComponent,
    InputTimeComponent,
    InputDateComponent,
    InputTextareaComponent,
    InputCheckboxComponent,
    AccordionModule,
    DateNavigatorComponent,
    GenericTableModule,
    ChipSetComponent,
    TextBadgeComponent,
    PopoverModule,
    FormatDateTimePipe,
    TranslateDataPipe
]
})
export class OrderSheetModule { }
