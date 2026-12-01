/* eslint-disable prettier/prettier */
import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatDatepickerModule } from "@angular/material/datepicker";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { MatProgressBarModule } from "@angular/material/progress-bar";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { MatRadioModule } from "@angular/material/radio";
import { MatTabsModule } from "@angular/material/tabs";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";

import { LoaderContentComponent } from "../../../../ui/loaders/loader-content/loader-content.component";
import { SharedModule } from "../core/shared/shared.module";

import { ContentsListComponent } from "./contents-list/contents-list.component";
import { ManageCategoryComponent } from "./manage-category/manage-category.component";
import { ViewContentComponent } from "./view-content/view-content.component";
import { ContentsComponent } from "./contents.component";
import { ContentsRoutingModule } from "./contents-routing.module";

@NgModule({
	declarations: [ContentsComponent, ContentsListComponent, ManageCategoryComponent, ViewContentComponent],
	imports: [
		CommonModule,
		ContentsRoutingModule,
		TranslocoModule,
		PageModule,
		GenericTableModule,
		CardComponent,
		BlockInfoComponent,
		MatTabsModule,
		HeaderModule,
		BreadcrumbComponent,
		BlockEmptyComponent,
		ErrorHandlerComponent,
		PageLayoutsModule,
		ButtonComponent,
		PageFiltersComponent,
		IconComponent,
		PageFiltersCompactComponent,
		ChipStatusComponent,
		InputTextComponent,
		SharedModule,
		SelectComponent,
		MatDatepickerModule,
		LoaderContentComponent,
		MatRadioModule,
		MatProgressSpinnerModule,
		MatProgressBarModule,
		MatFormFieldModule,
		MatInputModule
	]
})
export class ContentsModule {}
