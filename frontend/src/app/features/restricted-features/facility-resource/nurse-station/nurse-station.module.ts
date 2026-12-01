import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatMenuModule } from "@angular/material/menu";
import { TranslocoModule } from "@jsverse/transloco";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { InstitutionTypeWrapperComponent } from "@shared/components/wrapper/institution-type-wrapper/institution-type-wrapper.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { StatusSelectorComponent } from "@shared/components/wrapper/status-selector/status-selector.component";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTelComponent } from "@ui/controls/input-tel/input-tel.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { NurseStationFormComponent } from "./nurse-station-info/nurse-station-form/nurse-station-form.component";
import { NurseStationInfoComponent } from "./nurse-station-info/nurse-station-info.component";
import { SerivcePointSetupListComponent } from "./nurse-station-info/serivce-point-setup-list/serivce-point-setup-list.component";
import { NurseStationListComponent } from "./nurse-station-list.component";
import { NurseStationRoutingModule } from "./nurse-station-routing.module";

@NgModule({
	declarations: [NurseStationListComponent, NurseStationInfoComponent, NurseStationFormComponent],
	imports: [
		CommonModule,
		NurseStationRoutingModule,
		BreadcrumbComponent,
		ButtonComponent,
		CardComponent,
		ChipStatusComponent,
		ErrorHandlerComponent,
		GenericTableModule,
		HeaderModule,
		IconComponent,
		MatMenuModule,
		InputTelComponent,
		PageFiltersComponent,
		PageLayoutsModule,
		PageModule,
		SubHeaderComponent,
		TranslocoModule,
		LoaderContentComponent,
		BlockEmptyComponent,
		BlockInfoComponent,
		TextInfoComponent,
		IsEmptyPipe,
		InputDateComponent,
		SelectComponent,
		InputTextComponent,
		ChipSetComponent,
		InputRadioComponent,
		InputTextareaComponent,
		InstitutionTypeWrapperComponent,
		StatusSelectorComponent,
		CommonDatePipe,
		SerivcePointSetupListComponent
	]
})
export class NurseStationModule {}
