import { PdfViewerModule } from "ng2-pdf-viewer";

import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatDialogModule } from "@angular/material/dialog";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { CommonDateTimePipe } from "@shared/pipes/common-date-time.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BarcodeComponent } from "@ui/barcode/barcode.component";

import { SharedScheduleMasterModule } from "../../../appointment/shared/shared-schedule-master.module";

import { PrintSingleStickersMealComponent } from "./print-single-stickers-meal/print-single-stickers-meal.component";
import { PrintStickersMealComponent } from "./print-stickers-meal/print-stickers-meal.component";
import { LabStickerComponent } from "./print-stickers-tube/lab-sticker/lab-sticker.component";
import { PrintStickersTubeComponent } from "./print-stickers-tube/print-stickers-tube.component";
import { PrintSummaryMealComponent } from "./print-summary-meal/print-summary-meal.component";
import { ViewFilterTableListComponent } from "./view-filter-table-list/view-filter-table-list.component";
import { ViewOrdersDetailsComponent } from "./view-orders-details/view-orders-details.component";

@NgModule({
	declarations: [
		ViewOrdersDetailsComponent,
		ViewFilterTableListComponent,
		PrintStickersTubeComponent,
		PrintSingleStickersMealComponent,
		PrintStickersMealComponent,
		PrintSummaryMealComponent
	],
	exports: [ViewOrdersDetailsComponent, ViewFilterTableListComponent],
	imports: [
		CommonModule,
		PageFiltersCompactComponent,
		SharedScheduleMasterModule,
		BarcodeComponent,
		MatDialogModule,
		CommonDateTimePipe,
		IsEmptyPipe,
		PdfViewerModule,
		CommonDatePipe,
		LabStickerComponent
	]
})
export class LabTabSharedModule {}
