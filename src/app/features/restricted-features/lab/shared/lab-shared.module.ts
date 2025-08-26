import { CdkAccordionModule } from "@angular/cdk/accordion";
import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatTableModule } from "@angular/material/table";
import { MatTooltipModule } from "@angular/material/tooltip";
import { CommonDateTimePipe } from "@shared/pipes/common-date-time.pipe";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BlockInfoDetailComponent } from "@ui/blocks/block-info-detail/block-info-detail.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";

import { SharedScheduleMasterModule } from "../../appointment/shared/shared-schedule-master.module";

import { HistoryListMenuComponent } from "./history-list-menu/history-list-menu.component";
import { ReportItemsComponent } from "./report-items/report-items.component";

@NgModule({
	declarations: [HistoryListMenuComponent, ReportItemsComponent],
	exports: [HistoryListMenuComponent, ReportItemsComponent],
	imports: [
		CommonModule,
		CdkAccordionModule,
		MatTableModule,
		BlockInfoComponent,
		ButtonComponent,
		IconComponent,
		BlockInfoDetailComponent,
		CardComponent,
		InputTextComponent,
		MatTooltipModule,
		FormsModule,
		ReactiveFormsModule,
		CommonDateTimePipe,
		LoaderContentComponent,
		SharedScheduleMasterModule
	]
})
export class LabSharedModule {}
