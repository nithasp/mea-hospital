import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatCardModule } from "@angular/material/card";
import { MatDialogModule } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { MatRadioModule } from "@angular/material/radio";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { ImagePreviewComponent } from "@shared/components/feature/image-preview/image-preview.component";
import { BtnCheckboxFilterComponent } from "@shared/components/wrapper/btn-checkbox-filter/btn-checkbox-filter.component";
import { BtnDateFilterComponent } from "@shared/components/wrapper/btn-date-filter/btn-date-filter.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { FileUploadGalleryComponent } from "@shared/components/wrapper/file-upload-gallery/file-upload-gallery.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { CorpSupplyItemHttpService } from "@shared/services/local-services/http/corp-supply-item-http.service";
import { CorpSupplyItemWrapperService } from "@shared/services/local-services/wrapper/corp-supply-item-wrapper.service";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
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
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { SupplyCreateBaseInfoComponent } from "../supply-create-base-info/supply-create-base-info.component";
import { SupplyCreateStatusComponent } from "../supply-create-status/supply-create-status.component";
import { SupplyViewBasicComponent } from "../supply-view-basic/supply-view-basic.component";
import { SupplyViewDetailComponent } from "../supply-view-detail/supply-view-detail.component";
import { SupplyViewImageQrComponent } from "../supply-view-image-qr/supply-view-image-qr.component";
import { SupplyViewStatusComponent } from "../supply-view-status/supply-view-status.component";

import { SupplyImageQrUploadComponent } from "./supply-item-create/supply-image-qr-upload/supply-image-qr-upload.component";
import { SupplyItemCreateComponent } from "./supply-item-create/supply-item-create.component";
import { SupplyItemHistoryLogComponent } from "./supply-item-history-log/supply-item-history-log.component";
import { SupplyItemListComponent } from "./supply-item-list/supply-item-list.component";
import { SupplyImageQrViewComponent } from "./supply-item-view/supply-image-qr-view/supply-image-qr-view.component";
import { SupplyItemViewComponent } from "./supply-item-view/supply-item-view.component";
import { SupplyItemComponent } from "./supply-item.component";
import { SupplyItemRoutingModule } from "./supply-item-routing.module";
import { BasePricingComponent } from "../../base-pricing/base-pricing.component";
import { SupplySetupPricingComponent } from "./supply-setup-pricing/supply-setup-pricing.component";
import { BasePricingViewComponent } from "../../base-pricing-view/base-pricing-view.component";
import { PricingHistoryLogComponent } from "../../pricing-history-log/pricing-history-log.component";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";
import { InnerSideMenuComponent } from "@shared/components/wrapper/inner-side-menu/inner-side-menu.component";
import { InventoryMasterInventoryItemWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service";
import { InventoryMasterInventoryItemHttpServices } from "@shared/services/local-services/http/inventory-master-inventory-item-http.service";


@NgModule({
	declarations: [
		SupplyItemComponent,
		SupplyItemListComponent,
		SupplyItemCreateComponent,
		SupplyItemViewComponent,
    SupplySetupPricingComponent,
		SupplyItemHistoryLogComponent,
		SupplyImageQrUploadComponent,
		SupplyImageQrViewComponent
	],
	providers: [
    CorpSupplyItemWrapperService, 
    CorpSupplyItemHttpService, 
    InventoryMasterInventoryItemWrapperServices,
    InventoryMasterInventoryItemHttpServices,
    ConfirmationGuard
  ],
	imports: [
		CommonModule,
		SupplyItemRoutingModule,
		RouterLink,
		RouterLinkActive,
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
    BasePricingComponent,
    BasePricingViewComponent,
    PricingHistoryLogComponent,
    InnerSideMenuComponent,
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
		PopoverModule,
		InputCheckboxComponent,
		ChipSetComponent,
		UpdateAtInfoV2Component,
		DrawerComponent,
		IsEmptyPipe,
		BtnCheckboxFilterComponent,
		BtnDateFilterComponent,
		MatCardModule,
		CardInnerComponent,
		InputTextareaComponent,
		InputChipsComponent,
		InputDateComponent,
		AccordionModule,
		BlockEmptyComponent,
		SupplyViewBasicComponent,
		SupplyViewDetailComponent,
		SupplyViewImageQrComponent,
		SupplyViewStatusComponent,
		SupplyCreateBaseInfoComponent,
		SupplyCreateStatusComponent,
		FileUploadGalleryComponent,
		ImagePreviewComponent
  ]
})
export class SupplyItemModule {}
