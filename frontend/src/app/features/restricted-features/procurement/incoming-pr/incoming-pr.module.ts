import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatTooltipModule } from "@angular/material/tooltip";
import { TranslocoModule } from "@jsverse/transloco";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { NotePopoverComponent } from "@shared/components/feature/note-popover/note-popover.component";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { FileUploadV2Component } from "@shared/components/wrapper/file-upload v2/file-upload-v2.component";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { InventoryMasterApprovalCommitteeHttpService } from "@shared/services/local-services/http/inventory-master-approval-committee-http.service";
import { InventoryMasterInventoryItemHttpServices } from "@shared/services/local-services/http/inventory-master-inventory-item-http.service";
import { InventoryMasterOtherSetupHttpService } from "@shared/services/local-services/http/inventory-master-other-setup-http.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { InventoryMasterApprovalCommitteeWrapperService } from "@shared/services/local-services/wrapper/inventory-master-approval-committee-wrapper.service";
import { InventoryMasterInventoryItemWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { IncomingPrLayoutComponent } from "./incoming-pr-layout/incoming-pr-layout.component";
import { IncomingPrListComponent } from "./incoming-pr-list/incoming-pr-list.component";
import { IncomingPrRoutingModule } from "./incoming-pr-routing.module";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";
import { InventoryMasterStockOverviewHttpServices } from "@shared/services/local-services/http/inventory-master-stock-overview-http.service";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";

@NgModule({
	imports: [
		CommonModule,
		IncomingPrRoutingModule,
		TranslocoModule,
		BreadcrumbV2Component,
		PageModule,
		PageLayoutsModule,
		HeaderModule,
		TabLinksModule,
		ErrorHandlerComponent,
		CardComponent,
		PageFiltersCompactComponent,
		FiltersComboComponent,
		FlagComponent,
		GenericTableModule,
		ButtonComponent,
		NotePopoverComponent,
		ChipComponent,
		IsEmptyPipe,
		ChipSetComponent,
		PopoverModule,
		BlockEmptyComponent,
		AccordionModule,
		IconComponent,
		LoaderContentComponent,
		BlockInfoComponent,
		TextInfoComponent,
		InputTextComponent,
		SelectComponent,
		InputRadioComponent,
		InputDateComponent,
		InputTextareaComponent,
		UpdateAtInfoV2Component,
		FileUploadV2Component,
		PricePipe,
		MatTooltipModule,
		TableBaseComponent,
		DialogComponent
	],
	declarations: [IncomingPrLayoutComponent, IncomingPrListComponent],
	providers: [
		InventoryMasterApprovalCommitteeWrapperService,
		InventoryMasterApprovalCommitteeHttpService,
		InventoryMasterInventoryItemWrapperServices,
		InventoryMasterInventoryItemHttpServices,
		StaffWrapperService,
		StaffHttpService,
		InventoryMasterOtherSetupWrapperService,
		InventoryMasterOtherSetupHttpService,
		InventoryMasterStockOverviewWrapperServices,
		InventoryMasterStockOverviewHttpServices,
		PricePipe
	]
})
export class IncomingPrModule {}
