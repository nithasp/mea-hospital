import { GroupSelectSearchComponent } from "@ui/controls/group-select-search/group-select-search.component";
import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { RadiologyItemRoutingModule } from "./radiology-item-routing.module";
import { RadiologyItemComponent } from "./radiology-item.component";

import { RadiologyItemListComponent } from "./radiology-item-list/radiology-item-list.component";
import { RadiologyItemCreateComponent } from "./radiology-item-create/radiology-item-create.component";
import { RadiologyItemViewComponent } from "./radiology-item-view/radiology-item-view.component";
import { RadiologyItemWrapperService } from "@shared/services/local-services/wrapper/corp-radiology-item-wrapper.service";
import { RadiologyItemHttpService } from "@shared/services/local-services/http/corp-radiology-item-http.service";
import { RadiologyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-radiology-catlog-wrapper.service";
import { RadiologyCatlogHttpService } from "@shared/services/local-services/http/corp-radiology-catlog-http.service";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";

import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { TranslocoModule } from "@jsverse/transloco";
import { ReactiveFormsModule } from "@angular/forms";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { MatMenuModule } from "@angular/material/menu";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { MatDialogModule } from "@angular/material/dialog";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { MatRadioModule } from "@angular/material/radio";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BtnCheckboxFilterComponent } from "@shared/components/wrapper/btn-checkbox-filter/btn-checkbox-filter.component";
import { BtnDateFilterComponent } from "@shared/components/wrapper/btn-date-filter/btn-date-filter.component";
import { MatCardModule } from "@angular/material/card";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputChipsComponent } from "@ui/chips/input-chips/input-chips.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { RadiologyViewBasicComponent } from "./radiology-view-basic/radiology-view-basic.component";
import { RadiologyViewModalityComponent } from "./radiology-view-modality/radiology-view-modality.component";

import { BaseInfoComponent } from "./radiology-item-create/base-info/base-info.component";
import { ReferenceItemComponent } from "./radiology-item-create/reference-item/reference-item.component";
import { LabStatusConditionsComponent } from "./radiology-item-create/lab-status-conditions/lab-status-conditions.component";
import { InnerSideMenuComponent } from "@shared/components/wrapper/inner-side-menu/inner-side-menu.component";
import { RadiologyViewStatusComponent } from "./radiology-view-status/radiology-view-status.component";
import { RadiologyItemHistoryLogComponent } from "./radiology-item-history-log/radiology-item-history-log.component";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { DiagnosisCodeComponent } from "../../../../../shared/components/feature/diagnosis-code/diagnosis-code.component";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { PricingComponent } from './pricing/pricing.component';
import { BasePricingComponent } from "../../base-pricing/base-pricing.component";
import { BasePricingViewComponent } from "../../base-pricing-view/base-pricing-view.component";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PricingHistoryLogComponent } from "../../pricing-history-log/pricing-history-log.component";

@NgModule({
	declarations: [
		RadiologyItemComponent,
		RadiologyItemListComponent,
		RadiologyItemCreateComponent,
		RadiologyItemViewComponent,
		BaseInfoComponent,
		ReferenceItemComponent,
		LabStatusConditionsComponent,
		RadiologyViewModalityComponent,
		RadiologyItemHistoryLogComponent,
    PricingComponent
	],
	providers: [
		RadiologyItemWrapperService,
		RadiologyItemHttpService,
		RadiologyCatalogWrapperService,
		RadiologyCatlogHttpService,
    ConfirmationGuard,
	],
	imports: [
    CommonModule,
    RadiologyItemRoutingModule,
    TranslocoModule,
    PageLayoutsModule,
    HeaderModule,
		PageModule,
    ErrorHandlerComponent,
    CardComponent,
    PageFiltersComponent,
    ButtonComponent,
    IconComponent,
    GenericTableModule,
    ChipStatusComponent,
    MatMenuModule,
    LoaderContentComponent,
    MatDialogModule,
    ModalComponent,
    DialogComponent,
    ReactiveFormsModule,
    MatRadioModule,
    InputRadioComponent,
    BlockInfoComponent,
    InputSlideToggleComponent,
    BasePricingViewComponent,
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
    RadiologyViewBasicComponent,
    InnerSideMenuComponent,
    GroupSelectSearchComponent,
    RadiologyViewStatusComponent,
    AccordionModule,
    DiagnosisCodeComponent,
    BlockEmptyComponent,
    BasePricingComponent,
    PricingHistoryLogComponent,
]
})
export class RadiologyItemModule {}
