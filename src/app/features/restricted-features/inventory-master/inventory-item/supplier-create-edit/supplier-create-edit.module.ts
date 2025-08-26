import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { TranslocoModule } from "@jsverse/transloco";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { FileUploadV2Component } from "@shared/components/wrapper/file-upload v2/file-upload-v2.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";

import { PrincipalAndManufacturerInformationComponent } from "./principal-and-manufacturer-information/principal-and-manufacturer-information.component";
import { PromotionAndCriteriaInformationComponent } from "./promotion-and-criteria-information/promotion-and-criteria-information.component";
import { SupplierCardComponent } from "./supplier-card/supplier-card.component";
import { VendorAndPriceInformationComponent } from "./vendor-and-price-information/vendor-and-price-information.component";
import { SupplierCreateEditComponent } from "./supplier-create-edit.component";
import { SupplierCreateEditRoutingModule } from "./supplier-create-edit-routing.module";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { ProgressStatusWrapperComponent } from "@shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";
import { BlockInfoDetailComponent } from "@ui/blocks/block-info-detail/block-info-detail.component";

@NgModule({
	imports: [
		CommonModule,
		TranslocoModule,
		SupplierCreateEditRoutingModule,
		UpdateAtInfoV2Component,
		BlockInfoComponent,
		ButtonComponent,
		InputTextComponent,
		SelectComponent,
		InputCheckboxComponent,
		ErrorHandlerComponent,
		BlockEmptyComponent,
		FileUploadV2Component,
		IsEmptyPipe,
		IconComponent,
		InputSlideToggleComponent,
		AccordionModule,
		ChipSetComponent,
		LoaderContentComponent,
    PricePipe,
    ProgressStatusWrapperComponent,
    TextInfoComponent,
    TextTitleComponent,
    BlockInfoDetailComponent
	],
	declarations: [
		SupplierCreateEditComponent,
		SupplierCardComponent,
		VendorAndPriceInformationComponent,
		PromotionAndCriteriaInformationComponent,
		PrincipalAndManufacturerInformationComponent
	]
})
export class SupplierCreateEditModule {}
