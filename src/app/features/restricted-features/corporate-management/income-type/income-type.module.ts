import { DialogBasicWrapperComponent } from "src/app/features/design-system/modal-demo/dialog-demo-wrapper/dialog-wrapper-demo.component";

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
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { IncomeTypeHttpService } from "@shared/services/local-services/http/income-type-http.service";
import { IncomeTypeWrapperService } from "@shared/services/local-services/wrapper/income-type-wrapper.service";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { IncomeFormModalComponent } from "./income-form-modal/income-form-modal.component";
import { IncomeTypeViewComponent } from "./income-type-view/income-type-view.component";
import { IncomeTypeComponent } from "./income-type.component";
import { IncomeTypeRoutingModule } from "./income-type-routing.module";

@NgModule({
	declarations: [IncomeTypeComponent, IncomeFormModalComponent, IncomeTypeViewComponent],
	providers: [IncomeTypeHttpService, IncomeTypeWrapperService],
	imports: [
		CommonModule,
		IncomeTypeRoutingModule,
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
		MatDialogModule,
		ModalComponent,
		DialogComponent,
		ReactiveFormsModule,
		MatRadioModule,
		InputRadioComponent,
		BlockInfoComponent,
		InputSlideToggleComponent,
		TextInfoComponent,
		SelectComponent,
		InputTextComponent,
		AvatarComponent,
		DialogBasicWrapperComponent,
		PopoverModule,
		InputCheckboxComponent,
		ChipSetComponent,
		UpdateAtInfoV2Component,
		HistoryLogComponent,
		DrawerComponent,
		IsEmptyPipe
	]
})
export class IncomeTypeModule {}
