import { CommonModule, TitleCasePipe } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatMenuModule } from "@angular/material/menu";
import { TranslocoModule } from "@jsverse/transloco";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { AddressV2FormComponent } from "@shared/components/wrapper/address-form-v2/address-form-v2.component";
import { Addressv2Component } from "@shared/components/wrapper/addressv2/addressv2.component";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { FileUploadV2Component } from "@shared/components/wrapper/file-upload v2/file-upload-v2.component";
import { FileUploadGalleryComponent } from "@shared/components/wrapper/file-upload-gallery/file-upload-gallery.component";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { InnerSideMenuComponent } from "@shared/components/wrapper/inner-side-menu/inner-side-menu.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { FormatDateTimePipe } from "@shared/pipes/format-date-time.pipe";
import { InventoryMasterOtherSetupHttpService } from "@shared/services/local-services/http/inventory-master-other-setup-http.service";
import { InventoryMasterSupplierManagementHttpServices } from "@shared/services/local-services/http/inventory-master-supplier-management-http.service";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { InventoryMasterSupplierManagementWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-supplier-management-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputChipsComponent } from "@ui/chips/input-chips/input-chips.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { ContactInfoComponent } from "../shared/contact-info/contact-info.component";
import { ItemPriceComponent } from "../shared/item-price/item-price.component";

import { BasicInfoComponent } from "./create-vendor/basic-info/basic-info.component";
import { CompanyAccountDetailComponent } from "./create-vendor/company-account-detail/company-account-detail.component";
import { CreateVendorComponent } from "./create-vendor/create-vendor.component";
import { PrincipalManufacturesComponent } from "./create-vendor/principal-manufactures/principal-manufactures.component";
import { VendorLayoutComponent } from "./vendor-layout/vendor-layout.component";
import { VendorListComponent } from "./vendor-list/vendor-list.component";
import { VendorListHelper } from "./vendor-list/vendor-list.helper";
import { VendorRoutingModule } from "./vendor-routing.module";

@NgModule({
	declarations: [
		VendorListComponent,
		CreateVendorComponent,
		BasicInfoComponent,
		CompanyAccountDetailComponent,
		PrincipalManufacturesComponent,
		VendorLayoutComponent
	],
	providers: [
		InventoryMasterSupplierManagementHttpServices,
		InventoryMasterSupplierManagementWrapperServices,
		InventoryMasterOtherSetupWrapperService,
		InventoryMasterOtherSetupHttpService
	],
	imports: [
		CommonModule,
		VendorRoutingModule,
		PageLayoutsModule,
		HeaderModule,
		BreadcrumbV2Component,
		PageModule,
		TabLinksModule,
		InnerSideMenuComponent,
		TranslocoModule,
		ErrorHandlerComponent,
		BlockInfoComponent,
		PageFiltersComponent,
		ButtonComponent,
		IconComponent,
		CardComponent,
		GenericTableModule,
		MatMenuModule,
		FiltersComboComponent,
		InputSlideToggleComponent,
		TitleCasePipe,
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
		ContactInfoComponent,
		ChipStatusComponent,
		ItemPriceComponent,
		Addressv2Component,
		FormatDateTimePipe,
		LoaderContentComponent
	]
})
export class VendorModule {}
