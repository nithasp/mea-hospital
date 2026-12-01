import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PharmacyRoutingModule } from './pharmacy-routing.module';
import { PharmacyComponent } from './pharmacy.component';
import { PatientMedicalConditionsComponent } from './patient-medical-conditions/patient-medical-conditions.component';
import { IncomingOrdersComponent } from './incoming-orders/incoming-orders.component';
import { CardComponent } from "@ui/cards/card/card.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { TranslocoModule } from '@jsverse/transloco';
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { AllergyComponent } from './patient-medical-conditions/allergy/allergy.component';
import { VitalSignComponent } from './patient-medical-conditions/vital-sign/vital-sign.component';
import { DiagnosisComponent } from './patient-medical-conditions/diagnosis/diagnosis.component';
import { PatientOrderModule } from "../../../opd/opd-patient-info/patient-order/patient-order.module";
import { OpdPharmacyWrapperService } from '@shared/services/local-services/wrapper/opd-pharmacy-wrapper.service';
import { OpdPharmacyHttpService } from '@shared/services/local-services/http/opd-pharmacy-http.service';
import { PharmacyMedicationOrderComponent } from './incoming-orders/pharmacy-medication-order/pharmacy-medication-order.component'
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { SelectComponent } from '@ui/controls/select/select.component';
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { EditableTableCellComponent } from "@shared/components/feature/editable-table-cell/editable-table-cell.component";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { MatMenuModule } from '@angular/material/menu';
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { OpdHttpService } from '@shared/services/local-services/http/opd-http.service';
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PharmacySupplyOrderComponent } from './incoming-orders/pharmacy-supply-order/pharmacy-supply-order.component';
import { LoaderComponent } from "@ui/loaders/loader/loader.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { BlockEmptyComponent } from '@ui/blocks/block-empty/block-empty.component';
import { ReturnPharmacyComponent } from './incoming-orders/return-pharmacy/return-pharmacy.component';
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { PharmacyPassToComponent } from './incoming-orders/pharmacy-pass-to/pharmacy-pass-to.component';
import { CancelReturnComponent } from './incoming-orders/cancel-return/cancel-return.component';
import { RevertToOpenComponent } from './incoming-orders/revert-to-open/revert-to-open.component';
import { CancelOrderComponent } from './incoming-orders/cancel-order/cancel-order.component';
import { AccordionModule } from "@ui/accordion/accordion.module";
import { PharmacySlipComponent } from './incoming-orders/pharmacy-slip/pharmacy-slip.component';
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { PrintStickerComponent } from './incoming-orders/print-sticker/print-sticker.component';
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { PharmacyMedicationOrderAlertsComponent } from './incoming-orders/pharmacy-medication-order/pharmacy-medication-order-alerts/pharmacy-medication-order-alerts.component';
import { FlagComponent } from '@ui/flag/flag.component';
import { PatientOrderWrapperService } from '@shared/services/local-services/wrapper/patient-order-wrapper.service';
import { PatientOrderHttpService } from '@shared/services/local-services/http/patient-order-http.service';
import { PriceInfoComponent } from '@shared/components/feature/price-info/price-info.component';
import { NameTranslationPipe } from '@shared/pipes/name-translation.pipe';
@NgModule({
	providers: [
		OpdPharmacyWrapperService,
		OpdPharmacyHttpService,
		OpdWrapperService,
		OpdHttpService,
		PatientOrderHttpService,
		PatientOrderWrapperService
	],
	declarations: [
		PharmacyComponent,
		PatientMedicalConditionsComponent,
		IncomingOrdersComponent,
		AllergyComponent,
		VitalSignComponent,
		DiagnosisComponent,
		PharmacyMedicationOrderComponent,
		PharmacySupplyOrderComponent,
		ReturnPharmacyComponent,
		PharmacyPassToComponent,
		CancelReturnComponent,
		RevertToOpenComponent,
		CancelOrderComponent,
		PharmacySlipComponent,
		PrintStickerComponent,
		PharmacyMedicationOrderAlertsComponent
	],
	imports: [
		CommonModule,
		PharmacyRoutingModule,
		CardComponent,
		BlockInfoComponent,
		TranslocoModule,
		ButtonComponent,
		IconComponent,
		TabLinksModule,
		PatientOrderModule,
		GenericTableModule,
		SelectComponent,
		ChipSetComponent,
		PopoverModule,
		PriceInfoComponent,
		IsEmptyPipe,
		EditableTableCellComponent,
		PricePipe,
		MatMenuModule,
		ChipStatusComponent,
		LoaderContentComponent,
		LoaderComponent,
		ChipComponent,
		BlockEmptyComponent,
		DialogComponent,
		InputTextareaComponent,
		BlockEmptyComponent,
		AccordionModule,
		InputTextComponent,
		TextInfoComponent,
		UpdateAtInfoV2Component,
		InputTimeComponent,
		InputDateComponent,
		ModalComponent,
		PdfViewerModule,
		FlagComponent,
		NameTranslationPipe
	]
})
export class PharmacyModule { }

