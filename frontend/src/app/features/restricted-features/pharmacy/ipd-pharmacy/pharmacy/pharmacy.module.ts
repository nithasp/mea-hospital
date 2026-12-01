import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PharmacyRoutingModule } from './pharmacy-routing.module';
import { PharmacyComponent } from './pharmacy.component';
import { PatientMedicalConditionsComponent } from './patient-medical-conditions/patient-medical-conditions.component';
import { VitalSignComponent } from './patient-medical-conditions/vital-sign/vital-sign.component';
import { DiagnosisComponent } from './patient-medical-conditions/diagnosis/diagnosis.component';
import { AllergyComponent } from './patient-medical-conditions/allergy/allergy.component';
import { AccordionModule } from "@ui/accordion/accordion.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { TranslocoModule } from '@jsverse/transloco';
import { IncomingOrderComponent } from './incoming-order/incoming-order.component';
import { MedProfileComponent } from './incoming-order/med-profile/med-profile.component';
import { OrderComponent } from './incoming-order/order/order.component';
import { CardComponent } from "@ui/cards/card/card.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { ModalComponent } from '@ui/dialogs/modal/modal.component';
import { CancelOrderComponent } from './incoming-order/order/cancel-order/cancel-order.component';
import { PrintStickerComponent } from './incoming-order/order/print-sticker/print-sticker.component';
import { MatMenuModule } from '@angular/material/menu';
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { FlagComponent } from '@ui/flag/flag.component';
import { DialogComponent } from '@ui/dialogs/dialog/dialog.component';
import { InputTextareaComponent } from '@ui/controls/input-textarea/input-textarea.component';
import { PharmacyMedicationOrderComponent } from './incoming-order/order/pharmacy-medication-order/pharmacy-medication-order.component';
import { PharmacyMedicationOrderAlertsComponent } from './incoming-order/order/pharmacy-medication-order/pharmacy-medication-order-alerts/pharmacy-medication-order-alerts.component';
import { PatientOrderModule } from '../../../opd/opd-patient-info/patient-order/patient-order.module';
import { EditableTableCellComponent } from '@shared/components/feature/editable-table-cell/editable-table-cell.component';
import { PricePipe } from '@shared/pipes/format-price.pipe';
import { PharmacySupplyOrderComponent } from './incoming-order/order/pharmacy-supply-order/pharmacy-supply-order.component';
import { IPDPharmacyWrapperService } from '@shared/services/local-services/wrapper/ipd-pharmacy-wrapper.service';
import { IPDPharmacyHttpService } from '@shared/services/local-services/http/ipd-pharmacy-http.service';
import { IpdWrapperService } from '@shared/services/local-services/wrapper/ipd-wrapper.service.';
import { IpdHttpService } from '@shared/services/local-services/http/ipd-http.service';
import { PatientOrderHttpService } from '@shared/services/local-services/http/patient-order-http.service';
import { PatientOrderWrapperService } from '@shared/services/local-services/wrapper/patient-order-wrapper.service';
import { ReturnMedicineDialogComponent } from './incoming-order/order/return-medicine-dialog/return-medicine-dialog.component';
import { NameTranslationPipe } from '@shared/pipes/name-translation.pipe';
import { PriceInfoComponent } from '@shared/components/feature/price-info/price-info.component';
@NgModule({

  declarations: [
    PharmacyComponent,
    PatientMedicalConditionsComponent,
    VitalSignComponent,
    DiagnosisComponent,
    AllergyComponent,
    IncomingOrderComponent,
    MedProfileComponent,
    OrderComponent,
    CancelOrderComponent,
    PrintStickerComponent,
    PharmacyMedicationOrderComponent,
    PharmacyMedicationOrderAlertsComponent,
    PharmacySupplyOrderComponent,
    ReturnMedicineDialogComponent,
  ],
  providers: [
    IPDPharmacyWrapperService,
    IPDPharmacyHttpService,
    IpdWrapperService,
    IpdHttpService,
    PatientOrderHttpService,
    PatientOrderWrapperService
  ],
  imports: [
    CommonModule,
    PharmacyRoutingModule,
    AccordionModule,
    TabLinksModule,
    ButtonComponent,
    IconComponent,
    LoaderContentComponent,
    GenericTableModule,
    ChipSetComponent,
    PopoverModule,
    ChipComponent,
    TranslocoModule,
    CardComponent,
    BlockInfoComponent,
    BlockEmptyComponent,
    InputSlideToggleComponent,
    InputDateComponent,
    SelectComponent,
    InputTextComponent,
    ModalComponent,
    MatMenuModule,
    PdfViewerModule,
    FlagComponent,
    DialogComponent,
    InputTextareaComponent,
    PatientOrderModule,
    EditableTableCellComponent,
    PricePipe,
		NameTranslationPipe,
		PriceInfoComponent,
]
})
export class PharmacyModule { }
