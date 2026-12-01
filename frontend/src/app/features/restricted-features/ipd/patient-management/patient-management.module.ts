import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatButtonModule } from "@angular/material/button";
import { MatDialogModule } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { TranslocoModule } from "@jsverse/transloco";
import { CustomizeTableComponent } from "@shared/components/wrapper/customize-table/customize-table.component";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { CommonDateTimePipe } from "@shared/pipes/common-date-time.pipe";
import { FormatDateTimePipe } from "@shared/pipes/format-date-time.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { IpdBedTransferHttpService } from "@shared/services/local-services/http/ipd-bed-transfer-http.service";
import { IpdHttpService } from "@shared/services/local-services/http/ipd-http.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { PatientManagementHttpService } from "@shared/services/local-services/http/patient-management-http.service";
import { WardSetupHttpService } from "@shared/services/local-services/http/ward-setup-item-http.service";
import { IpdBedTransferWrapperService } from "@shared/services/local-services/wrapper/ipd-bed-transfer-wrapper.service";
import { IpdWrapperService } from "@shared/services/local-services/wrapper/ipd-wrapper.service.";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { PatientManagementWrapperService } from "@shared/services/local-services/wrapper/patient-management-wrapper.service";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { CommonDatePipe } from "../../../../shared/pipes/common-date.pipe";
import { ReleaseBedDialogComponent } from "../../admission-center/bed-overview/release-bed-dialog/release-bed-dialog.component";

import { BedDetailsViewComponent } from "./bed-transfer/bed-details-view/bed-details-view.component";
import { BedTransferComponent } from "./bed-transfer/bed-transfer.component";
import { BedTransferListComponent } from "./bed-transfer/bed-transfer-list/bed-transfer-list.component";
import { CaseTransferComponent } from "./case-transfer/case-transfer.component";
import { ConsultationComponent } from "./consultation/consultation.component";
import { ConsultationListComponent } from "./consultation/consultation-list/consultation-list.component";
import { ConsultationViewComponent } from "./consultation/consultation-view/consultation-view.component";
import { DeleteConsultationComponent } from "./consultation/delete-consultation/delete-consultation.component";
import { OffServiceDialogComponent } from "./consultation/off-service-dialog/off-service-dialog.component";
import { PatientManagementComponent } from "./patient-management.component";
import { PatientManagementRoutingModule } from "./patient-management-routing.module";

@NgModule({
	declarations: [
		PatientManagementComponent,
		ConsultationComponent,
		CaseTransferComponent,
		BedTransferComponent,
		BedTransferListComponent,
		BedDetailsViewComponent,
		ConsultationViewComponent,
		ConsultationListComponent,
		DeleteConsultationComponent,
		OffServiceDialogComponent
	],
	providers: [
		IpdBedTransferHttpService,
		IpdBedTransferWrapperService,
		WardSetupHttpService,
		WardSetupWrapperService,
		OpdWrapperService,
		OpdHttpService,
		PatientManagementWrapperService,
		PatientManagementHttpService,
		MasterDataService,
		IpdWrapperService,
		IpdHttpService
	],
	imports: [
		CommonModule,
		PatientManagementRoutingModule,
		TranslocoModule,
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
		GenericTableModule,
		AccordionModule,
		UpdateAtInfoV2Component,
		ReleaseBedDialogComponent,
		DeleteDialogWrapperComponent,
		InputRadioComponent,
		InputSlideToggleComponent,
		BlockEmptyComponent,
		CustomizeTableComponent,
		ChipSetComponent,
		IsEmptyPipe,
		CommonDateTimePipe,
		MatButtonModule,
		MatMenuModule,
		ChipStatusComponent,
		DialogComponent,
		MatDialogModule,
		FormatDateTimePipe,
		CommonDatePipe
	]
})
export class PatientManagementModule {}
