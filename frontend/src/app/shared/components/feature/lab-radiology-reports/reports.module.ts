import { CdkScrollableModule } from "@angular/cdk/scrolling";
import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
import { MatListModule } from "@angular/material/list";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { MatSelectModule } from "@angular/material/select";
import { MatTableModule } from "@angular/material/table";
import { MatToolbarModule } from "@angular/material/toolbar";
import { MatTooltipModule } from "@angular/material/tooltip";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { LineChartComponent } from "@shared/components/feature/charts/line-chart/line-chart.component";
import { PatientInfoLayoutComponent } from "@shared/components/feature/patient-info-layout/patient-info-layout.component";
import { CommonDateTimePipe } from "@shared/pipes/common-date-time.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { LabXRayService } from "@shared/services/local-services/http/lab-x-ray.service";
import { LabXRayWrapperService } from "@shared/services/local-services/wrapper/lab-x-ray-wrapper.service";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { ButtonToggleComponent } from "@ui/button-toggle/button-toggle.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { SidebarAccordionComplexComponent } from "@ui/sidebar-accordion-complex/sidebar-accordion-complex.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { LineChartsV2Component } from "../charts/line-charts-v2/line-charts-v2.component";

import { LabReportComparisionChartComponent } from "./lab-report-comparision-chart/lab-report-comparision-chart.component";
import { PrintLabXrayPopupComponent } from "./print-lab-xray-popup/print-lab-xray-popup.component";
import { ReportLabResultComponent } from "./report-lab-result/report-lab-result.component";
import { ReportXrayResultComponent } from "./report-xray-result/report-xray-result.component";
import { ReportsComponent } from "./reports.component";

@NgModule({
	declarations: [
		ReportLabResultComponent,
		ReportXrayResultComponent,
		ReportsComponent,
		PrintLabXrayPopupComponent,
		LabReportComparisionChartComponent
	],
	imports: [
		CommonModule,
		TranslocoModule,
		MatSelectModule,
		MatTableModule,
		CdkScrollableModule,
		IsEmptyPipe,
		ReactiveFormsModule,
		CommonDateTimePipe,
		PopoverModule,
		MatTooltipModule,
		SidebarAccordionComplexComponent,
		CardComponent,
		BlockInfoComponent,
		ButtonComponent,
		IconComponent,
		InputSlideToggleComponent,
		LoaderContentComponent,
		ChipSetComponent,
		TextInfoComponent,
		PatientInfoLayoutComponent,
		BlockEmptyComponent,
		LineChartsV2Component,
		MatDialogModule,
		MatProgressSpinnerModule,
		MatToolbarModule,
		MatListModule,
		DialogComponent,
		LineChartComponent,
		SelectComponent,
		ButtonToggleComponent
	],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }, LabXRayService, LabXRayWrapperService]
})
export class ReportsModule {}
