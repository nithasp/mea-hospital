import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { MatRadioModule } from "@angular/material/radio";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { TranslocoModule } from "@jsverse/transloco";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { FilterPipe } from "@shared/pipes/filter.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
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

import { CorpServiceItemWrapperService } from "@shared/services/local-services/wrapper/corp-service-item-wrapper.service";
import { CorpServiceItemHttpService } from "@shared/services/local-services/http/corp-service-item-http.service";
import { ServiceItemListComponent } from "./service-item-list/service-item-list.component";
import { ServiceItemViewComponent } from "./service-item-view/service-item-view.component";
import { ServiceItemViewBasicComponent } from "./service-item-view-basic/service-item-view-basic.component";
import { ServiceItemViewModalityComponent } from "./service-item-view-modality/service-item-view-modality.component";
import { ServiceItemViewStatusComponent } from "./service-item-view-status/service-item-view-status.component";
import { ServiceItemHistoryLogComponent } from "./service-item-history-log/service-item-history-log.component";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { ServiceItemCreateComponent } from "./service-item-create/service-item-create.component";
import { InputChipsComponent } from "@ui/chips/input-chips/input-chips.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { DiagnosisCodeComponent } from "@shared/components/feature/diagnosis-code/diagnosis-code.component";
import { MatFormFieldModule } from "@angular/material/form-field";
import { ServiceItemComponent } from "./service-item.component";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { BtnCheckboxFilterComponent } from "@shared/components/wrapper/btn-checkbox-filter/btn-checkbox-filter.component";
import { ServiceItemRoutingModule } from "./service-item-routing.module";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { InnerSideMenuComponent } from "@shared/components/wrapper/inner-side-menu/inner-side-menu.component";
import { ServicePricingComponent } from './service-pricing/service-pricing.component';
import { BasePricingComponent } from "../../base-pricing/base-pricing.component";
import { BasePricingViewComponent } from "../../base-pricing-view/base-pricing-view.component";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";

@NgModule({
	declarations: [
		ServiceItemComponent,
		ServiceItemCreateComponent,
		ServiceItemListComponent,
		ServiceItemViewComponent,
		ServiceItemViewBasicComponent,
		ServiceItemViewModalityComponent,
		ServiceItemViewStatusComponent,
		ServiceItemHistoryLogComponent,
    ServicePricingComponent
	],
	providers: [CorpServiceItemWrapperService, CorpServiceItemHttpService,ConfirmationGuard],
	imports: [
    CommonModule,
    ServiceItemRoutingModule,
    TranslocoModule,
    PageLayoutsModule,
    HeaderModule,
    PageModule,
    BreadcrumbV2Component,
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
    BasePricingViewComponent,
    TextInfoComponent,
    SelectComponent,
    PopoverModule,
    InputCheckboxComponent,
    FilterPipe,
    DrawerComponent,
    UpdateAtInfoV2Component,
    IsEmptyPipe,
    BtnCheckboxFilterComponent,
    RouterLink,
    RouterLinkActive,
    AccordionModule,
    BlockEmptyComponent,
    InputChipsComponent,
    CardInnerComponent,
    InputTextareaComponent,
    InputDateComponent,
    MatFormFieldModule,
    DiagnosisCodeComponent,
    InputRadioComponent,
    TabLinksModule,
    InnerSideMenuComponent,
    BasePricingComponent
]
})
export class ServiceItemModule {}
