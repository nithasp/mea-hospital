import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { MatRadioModule } from "@angular/material/radio";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { HistoryLogComponent } from "@shared/components/feature/history-log/history-log.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { FilterPipe } from "@shared/pipes/filter.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { MedicalCodeHttpService } from "@shared/services/local-services/http/medical-code-http.service";
import { MedicalCodeWrapperService } from "@shared/services/local-services/wrapper/medical-code-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { MedicalCodeComponent } from "./medical-code/medical-code.component";
import { MedicalCodeChildViewComponent } from "./medical-code/medical-code-child-view/medical-code-child-view.component";
import { MedicalCodeFormModalComponent } from "./medical-code-form-modal/medical-code-form-modal.component";
import { MedicalCodeParentViewComponent } from "./medical-code-parent-view/medical-code-parent-view.component";
import { MedicalFormPageComponent } from "./medical-form-page/medical-form-page.component";
import { MedicalCodeListComponent } from "./medical-code-list.component";
import { MedicalCodeListRoutingModule } from "./medical-code-list-routing.module";

@NgModule({
	declarations: [
		MedicalCodeListComponent,
		MedicalCodeComponent,
		MedicalCodeFormModalComponent,
		MedicalFormPageComponent,
		MedicalCodeChildViewComponent,
		MedicalCodeParentViewComponent
	],
	imports: [
		CommonModule,
		MedicalCodeListRoutingModule,
		TranslocoModule,
		PageLayoutsModule,
		HeaderModule,
		PageModule,
		BreadcrumbComponent,
		ErrorHandlerComponent,
		CardComponent,
		PageFiltersComponent,
		ButtonComponent,
		IconComponent,
		GenericTableModule,
		ChipStatusComponent,
		MatMenuModule,
		PageFiltersCompactComponent,
		LoaderContentComponent,
		ChipSetComponent,
		BlockInfoComponent,
		MatRadioModule,
		ReactiveFormsModule,
		MatDialogModule,
		DialogComponent,
		InputTextComponent,
		InputSlideToggleComponent,
		TextInfoComponent,
		SelectComponent,
		PopoverModule,
		InputCheckboxComponent,
		FilterPipe,
		HistoryLogComponent,
		DrawerComponent,
		UpdateAtInfoV2Component,
		IsEmptyPipe
	],
	providers: [MedicalCodeHttpService, MedicalCodeWrapperService]
})
export class MedicalCodeListModule {}
