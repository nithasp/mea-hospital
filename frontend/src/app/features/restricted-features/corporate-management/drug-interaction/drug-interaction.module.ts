import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatMenuModule } from "@angular/material/menu";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { ActiveStatusToggleControlComponent } from "@shared/components/wrapper/active-status-toggle-control/active-status-toggle-control.component";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { CorpDrugInteractionHttpService } from "@shared/services/local-services/http/corp-drug-interaction-http.service";
import { CorpPharmacyItemHttpService } from "@shared/services/local-services/http/corp-pharmacy-item-http.service";
import { CorpDrugInteractionWrapperService } from "@shared/services/local-services/wrapper/corp-drug-interaction-wrapper.service";
import { CorpPharmacyItemWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-item-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";

import { IsEmptyPipe } from "../../../../shared/pipes/is-empty.pipe";
import { InputRadioComponent } from "../../../../ui/controls/input-radio/input-radio.component";
import { DrawerComponent } from "../../../../ui/drawer/drawer.component";
import { TextInfoComponent } from "../../../../ui/text/text-info/text-info.component";

import { DrugInteractionCreateComponent } from "./drug-interaction-create/drug-interaction-create.component";
import { DrugInteractionListComponent } from "./drug-interaction-list/drug-interaction-list.component";
import { DrugInteractionViewComponent } from "./drug-interaction-view/drug-interaction-view.component";
import { DrugInteractionViewBasicComponent } from "./drug-interaction-view/drug-interaction-view-basic/drug-interaction-view-basic.component";
import { DrugInteractionViewPriceComponent } from "./drug-interaction-view/drug-interaction-view-price/drug-interaction-view-price.component";
import { DrugInteractionRoutingModule } from "./drug-interaction-routing.module";
import { FormatDateTimePipe } from "../../../../shared/pipes/format-date-time.pipe";

@NgModule({
	providers: [
		CorpDrugInteractionWrapperService,
		CorpDrugInteractionHttpService,
		CorpPharmacyItemWrapperService,
		CorpPharmacyItemHttpService
	],
	declarations: [
		DrugInteractionViewComponent,
		DrugInteractionCreateComponent,
		DrugInteractionListComponent,
		DrugInteractionViewPriceComponent,
		DrugInteractionViewBasicComponent
	],
	imports: [
    CommonModule,
    TranslocoModule,
    DrugInteractionRoutingModule,
    BreadcrumbV2Component,
    MatMenuModule,
    ErrorHandlerComponent,
    PageFiltersComponent,
    BlockInfoComponent,
    CardComponent,
    InputSlideToggleComponent,
    ButtonComponent,
    GenericTableModule,
    IconComponent,
    ChipStatusComponent,
    PageLayoutsModule,
    HeaderModule,
    PageModule,
    LoaderContentComponent,
    InputTextComponent,
    ActiveStatusToggleControlComponent,
    SelectComponent,
    InputTextareaComponent,
    UpdateAtInfoV2Component,
    DrawerComponent,
    IsEmptyPipe,
    TextInfoComponent,
    InputRadioComponent,
    FormatDateTimePipe
]
})
export class DrugInteractionModule {}
