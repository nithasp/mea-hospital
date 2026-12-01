import { PdfViewerModule } from "ng2-pdf-viewer";

import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatDialogModule } from "@angular/material/dialog";
import { TranslocoModule } from "@jsverse/transloco";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { CorpPharmacyCatalogHttpService } from "@shared/services/local-services/http/corp-pharmacy-catalog-http.service";
import { ORPatientListHttpService } from "@shared/services/local-services/http/or-patient-list-http.service";
import { CorpPharmacyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-catalog-wrapper.servic";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";

import { HeaderModule } from "../../../layout/header/header.module";
import { PageModule } from "../../../layout/page/page.module";
import { PageLayoutsModule } from "../../../layout/page-layouts/page-layouts.module";
import { FiltersComboComponent } from "../../../shared/components/wrapper/filters-combo/filters-combo.component";
import { OrRequestStatusComponent } from "../../../shared/components/wrapper/or-request/or-request-status/or-request-status.component";
import { PageFiltersComponent } from "../../../shared/components/wrapper/page-filters/page-filters.component";
import { PageFiltersCompactComponent } from "../../../shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { IsEmptyPipe } from "../../../shared/pipes/is-empty.pipe";
import { BreadcrumbComponent } from "../../../ui/breadcrumb/breadcrumb.component";
import { ChipComponent } from "../../../ui/chips/chip/chip.component";
import { InputDateComponent } from "../../../ui/controls/input-date/input-date.component";
import { InputSlideToggleComponent } from "../../../ui/controls/input-slide-toggle/input-slide-toggle.component";
import { DialogComponent } from "../../../ui/dialogs/dialog/dialog.component";
import { FlagComponent } from "../../../ui/flag/flag.component";
import { GenericTableModule } from "../../../ui/tables/generic-table/generic-table.module";
import { SharedScheduleMasterModule } from "../appointment/shared/shared-schedule-master.module";

import { FilterComboHelper } from "./prepare-serve-meal/prepare-serve-meal-filter-combo.helper";
import { PrintStickerMealComponent } from "./prepare-serve-meal/print-sticker-meal/print-sticker-meal.component";
import { NutritionMealRoutingModule } from "./nutrition-meal-routing.module";

@NgModule({
	declarations: [PrintStickerMealComponent],
	providers: [
		FilterComboHelper,
		ORPatientListHttpService,
		ORPatientListWrapperService,
		CorpPharmacyCatalogWrapperService,
		CorpPharmacyCatalogHttpService
	],
	imports: [
		CommonDatePipe,
		CommonModule,
		NutritionMealRoutingModule,
		ButtonComponent,
		IconComponent,
		LoaderContentComponent,
		MatDialogModule,
		BlockInfoComponent,
		CardComponent,
		TranslocoModule,
		PageModule,
		PageLayoutsModule,
		HeaderModule,
		BreadcrumbComponent,
		PageFiltersComponent,
		FiltersComboComponent,
		InputSlideToggleComponent,
		PageFiltersCompactComponent,
		InputDateComponent,
		GenericTableModule,
		OrRequestStatusComponent,
		IsEmptyPipe,
		ChipComponent,
		SharedScheduleMasterModule,
		DialogComponent,
		FlagComponent,
		PdfViewerModule
	]
})
export class NutritionMealModule {}
