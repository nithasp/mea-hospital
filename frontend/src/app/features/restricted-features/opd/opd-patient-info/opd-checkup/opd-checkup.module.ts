import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { OpdCheckupRoutingModule } from "./opd-checkup-routing.module";

import { OpdCheckupComponent } from "./opd-checkup.component";
import { OpdCheckupEyeComponent } from "./opd-checkup-eye/opd-checkup-eye.component";
import { OpdCheckupEarComponent } from "./opd-checkup-ear/opd-checkup-ear.component";

import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";

import { ReactiveFormsModule } from "@angular/forms";
import { MatMenuModule } from "@angular/material/menu";
import { MatListModule } from "@angular/material/list";
import { MatDialogModule } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { PatientReviewComponent } from "@shared/components/feature/patient-review/patient-review.component";
import { PatientInfoLayoutComponent } from "../patient-info-layout/patient-info-layout.component";
import { LineChartComponent } from "@shared/components/feature/charts/line-chart/line-chart.component";
import { LoaderComponent } from "@ui/loaders/loader/loader.component";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { CommonDateTimePipe } from "@shared/pipes/common-date-time.pipe";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { OpdCheckupHttpService } from "@shared/services/local-services/http/opd-checkup-http.service";
import { OpdCheckupWrapperService } from "@shared/services/local-services/wrapper/opd-checkup-wrapper.service";
import { CardComponent } from "@ui/cards/card/card.component";
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { EyeTableFormComponent } from './opd-checkup-eye/eye-table-form/eye-table-form.component';
import { NotePopoverComponent } from "@shared/components/feature/note-popover/note-popover.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { MatRadioModule } from "@angular/material/radio";
import { EarTableFormComponent } from './opd-checkup-ear/ear-table-form/ear-table-form.component';
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { ChartModule } from "angular-highcharts";
import { HearingLossComparisonComponent } from './opd-checkup-ear/hearing-loss-comparison/hearing-loss-comparison.component';
import { OpdCheckupOralComponent } from './opd-checkup-oral/opd-checkup-oral.component';
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { OpdCheckupLungsComponent } from './opd-checkup-lungs/opd-checkup-lungs.component';

@NgModule({
	declarations: [
		OpdCheckupComponent,
		OpdCheckupEyeComponent,
		OpdCheckupEarComponent,
		EyeTableFormComponent,
    EarTableFormComponent,
    HearingLossComparisonComponent,
    OpdCheckupOralComponent,
    OpdCheckupLungsComponent,
	],
	providers: [
    OpdHttpService, 
    OpdWrapperService, 
    OpdCheckupHttpService, 
    OpdCheckupWrapperService
  ],
	imports: [
		CommonModule,
		OpdCheckupRoutingModule,

		ReactiveFormsModule,
		MatMenuModule,
		MatListModule,
		MatDialogModule,
		TranslocoModule,

		PopoverModule,
		GenericTableModule,

		ButtonComponent,
		IconComponent,
		BlockInfoComponent,
		UpdateAtInfoV2Component,
		InputTextareaComponent,
		ModalComponent,
		DialogComponent,
		InputTextComponent,
		ChipStatusComponent,
		InputTimeComponent,
		SelectComponent,
		ChipSetComponent,
		PatientReviewComponent,
		PatientInfoLayoutComponent,
		LineChartComponent,
		LoaderComponent,
		LoaderContentComponent,
		CommonDateTimePipe,
		CommonDatePipe,
		CardComponent,
		TabComponent,
    NotePopoverComponent,
    InputRadioComponent,
    MatRadioModule,
    InputSlideToggleComponent,
    ChartModule,
    InputCheckboxComponent,
	]
})
export class OpdCheckupModule {}
