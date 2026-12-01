import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatMenuModule } from "@angular/material/menu";
import { MatSelectModule } from "@angular/material/select";
import { MatTooltipModule } from "@angular/material/tooltip";
import { TranslocoModule } from "@jsverse/transloco";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { NotePopoverComponent } from "@shared/components/feature/note-popover/note-popover.component";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { FileUploadV2Component } from "@shared/components/wrapper/file-upload v2/file-upload-v2.component";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { InnerSideMenuComponent } from "@shared/components/wrapper/inner-side-menu/inner-side-menu.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { ProgressStatusWrapperComponent } from "@shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { InventoryManualeHttpServices } from "@shared/services/local-services/http/inventory-manual-http.service";
import { InventoryMasterInventoryItemHttpServices } from "@shared/services/local-services/http/inventory-master-inventory-item-http.service";
import { InventoryMasterStockOverviewHttpServices } from "@shared/services/local-services/http/inventory-master-stock-overview-http.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { InventoryManualWrapperServices } from "@shared/services/local-services/wrapper/inventory-manual.wrapper.service";
import { InventoryMasterInventoryItemWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service";
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BlockInfoDetailComponent } from "@ui/blocks/block-info-detail/block-info-detail.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputChipsComponent } from "@ui/chips/input-chips/input-chips.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

import { ManualDispatchCreateEditComponent } from "./manual-dispatch-create-edit/manual-dispatch-create-edit.component";
import { ManualDispatchListComponent } from "./manual-dispatch-list/manual-dispatch-list.component";
import { ManualDispatchViewComponent } from "./manual-dispatch-view/manual-dispatch-view.component";
import { ManualDispatchComponent } from "./manual-dispatch.component";
import { ManualDispatchRoutingModule } from "./manual-dispatch-routing.module";

@NgModule({
	providers: [
		InventoryManualWrapperServices,
		InventoryManualeHttpServices,
		InventoryMasterStockOverviewWrapperServices,
		InventoryMasterStockOverviewHttpServices,
		InventoryMasterInventoryItemWrapperServices,
		InventoryMasterInventoryItemHttpServices,
		CompanyWrapperService,
		CompanyHttpService,
		StaffWrapperService,
		StaffHttpService
	],
	declarations: [
		ManualDispatchComponent,
		ManualDispatchListComponent,
		ManualDispatchCreateEditComponent,
		ManualDispatchViewComponent
	],
	imports: [
		CommonModule,
		ManualDispatchRoutingModule,
		PageLayoutsModule,
		TranslocoModule,
		HeaderModule,
		BreadcrumbV2Component,
		PageModule,
		TabLinksModule,
		SelectComponent,
		LoaderContentComponent,
		TabLinksModule,
		InnerSideMenuComponent,
		ChipComponent,
		GenericTableModule,
		CardComponent,
		BlockInfoComponent,
		ButtonComponent,
		IconComponent,
		MatMenuModule,
		PageFiltersComponent,
		FiltersComboComponent,
		InputSlideToggleComponent,
		ChipComponent,
		SelectComponent,
		TextInfoComponent,
		InputChipsComponent,
		PopoverModule,
		CardInnerComponent,
		InputDateComponent,
		InputTextareaComponent,
		InputTextComponent,
		InputRadioComponent,
		TextBadgeComponent,
		FormsModule,
		ReactiveFormsModule,
		InputCheckboxComponent,
		UpdateAtInfoV2Component,
		ChipStatusComponent,
		ChipSetComponent,
		NotePopoverComponent,
		FlagComponent,
		FileUploadV2Component,
		BlockInfoDetailComponent,
		TextTitleComponent,
		ProgressStatusWrapperComponent,
		MatFormFieldModule,
		MatSelectModule,
		MatTooltipModule
	]
})
export class ManualDispatchModule {}
