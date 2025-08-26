import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatMenuModule } from "@angular/material/menu";
import { TranslocoModule } from "@jsverse/transloco";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { NotePopoverComponent } from "@shared/components/feature/note-popover/note-popover.component";
import { AddressV2FormComponent } from "@shared/components/wrapper/address-form-v2/address-form-v2.component";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { CustomizeTableComponent } from "@shared/components/wrapper/customize-table/customize-table.component";
import { FileUploadV2Component } from "@shared/components/wrapper/file-upload v2/file-upload-v2.component";
import { FileUploadGalleryComponent } from "@shared/components/wrapper/file-upload-gallery/file-upload-gallery.component";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { InnerSideMenuComponent } from "@shared/components/wrapper/inner-side-menu/inner-side-menu.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { SharedHttpService } from "@shared/services/global-services/http/shared-http.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterOtherSetupHttpService } from "@shared/services/local-services/http/inventory-master-other-setup-http.service";
import { InventoryPoReceiveHttpServices } from "@shared/services/local-services/http/inventory-po-receive-http.service";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { InventoryPoReceiveWrapperServices } from "@shared/services/local-services/wrapper/inventory-po-receive-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputChipsComponent } from "@ui/chips/input-chips/input-chips.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputDateRangeComponent } from "@ui/controls/input-date-range/input-date-range.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

import { POListListingComponent } from "./po-list-listing/po-list-listing.component";
import { POListComponent } from "./po-list.component";
import { POListRoutingModule } from "./po-list-routing.module";

@NgModule({
	declarations: [POListComponent, POListListingComponent],
	imports: [
		CommonModule,
		POListRoutingModule,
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
		FileUploadGalleryComponent,
		FileUploadV2Component,
		InputRadioComponent,
		TextBadgeComponent,
		FormsModule,
		ReactiveFormsModule,
		AddressV2FormComponent,
		InputCheckboxComponent,
		UpdateAtInfoV2Component,
		ChipStatusComponent,
		ChipSetComponent,
		NotePopoverComponent,
		DialogComponent,
		CustomizeTableComponent,
		InputDateRangeComponent,
		TextTitleComponent
	],
	providers: [
		InventoryMasterOtherSetupHttpService,
		InventoryMasterOtherSetupWrapperService,
		SharedHttpService,
		SharedWrapperService,
		InventoryPoReceiveHttpServices,
		InventoryPoReceiveWrapperServices
	]
})
export class POListModule {}
