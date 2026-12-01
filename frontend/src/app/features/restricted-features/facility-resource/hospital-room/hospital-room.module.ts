import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatDialogModule } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { TranslocoModule } from "@jsverse/transloco";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { InstitutionTypeWrapperComponent } from "@shared/components/wrapper/institution-type-wrapper/institution-type-wrapper.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { ProgressStatusWrapperComponent } from "@shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { GroupSelectSearchComponent } from "@ui/controls/group-select-search/group-select-search.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { HospitalRoomDeleteDialogComponent } from "./hospital-room-delete-dialog/hospital-room-delete-dialog.component";
import { HospitalRoomFormComponent } from "./hospital-room-info/hospital-room-form/hospital-room-form.component";
import { HospitalRoomInfoComponent } from "./hospital-room-info/hospital-room-info.component";
import { HospitalRoomListComponent } from "./hospital-room-list.component";
import { HospitalRoomRoutingModule } from "./hospital-room-routing.module";

@NgModule({
	declarations: [
		HospitalRoomListComponent,
		HospitalRoomInfoComponent,
		HospitalRoomFormComponent,
		HospitalRoomDeleteDialogComponent
	],
	imports: [
		CommonModule,
		HospitalRoomRoutingModule,
		HeaderModule,
		PageModule,
		PageLayoutsModule,
		SubHeaderComponent,
		BreadcrumbComponent,
		ButtonComponent,
		IconComponent,
		TranslocoModule,
		GenericTableModule,
		CardComponent,
		ChipSetComponent,
		MatMenuModule,
		GroupSelectSearchComponent,
		BlockInfoComponent,
		InputTextComponent,
		SelectComponent,
		TextInfoComponent,
		TableBaseComponent,
		DialogComponent,
		MatDialogModule,
		ErrorHandlerComponent,
		PageFiltersComponent,
		BlockEmptyComponent,
		LoaderContentComponent,
		IsEmptyPipe,
		ProgressStatusWrapperComponent,
		InstitutionTypeWrapperComponent
	]
})
export class HospitalRoomModule {}
