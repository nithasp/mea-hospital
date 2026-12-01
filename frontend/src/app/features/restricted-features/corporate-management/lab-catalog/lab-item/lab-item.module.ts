import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { LabItemRoutingModule } from "./lab-item-routing.module";

import { LabItemComponent } from "./lab-item.component";
import { LabItemListComponent } from "./lab-item-list/lab-item-list.component";
import { LabItemCreateComponent } from "./lab-item-create/lab-item-create.component";

import { LabItemWrapperService } from "@shared/services/local-services/wrapper/corp-lab-item-wrapper.service";
import { LabItemHttpService } from "@shared/services/local-services/http/corp-lab-item-http.service";

import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { TranslocoModule } from "@jsverse/transloco";
import { ReactiveFormsModule } from "@angular/forms";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { MatMenuModule } from "@angular/material/menu";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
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
import { LabResultComponent } from "./lab-item-create/lab-result/lab-result.component";
import { LabResultValueRangeComponent } from "./lab-item-create/lab-result/lab-result-value-range/lab-result-value-range.component";
import { LabResultChoiceItemComponent } from "./lab-item-create/lab-result/lab-result-choice-item/lab-result-choice-item.component";

import { BtnCheckboxFilterComponent } from "@shared/components/wrapper/btn-checkbox-filter/btn-checkbox-filter.component";
import { BtnDateFilterComponent } from "@shared/components/wrapper/btn-date-filter/btn-date-filter.component";
import { MatCardModule } from "@angular/material/card";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputChipsComponent } from "@ui/chips/input-chips/input-chips.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { CropLabCatalogWrapperService } from "@shared/services/local-services/wrapper/crop-lab-catlog-wrapper.service";
import { LabCatLogHttpService } from "@shared/services/local-services/http/corp-lab-catlog.service";
import { BaseInfoComponent } from "../base-info/base-info.component";
import { LabStatusConditionsComponent } from "../lab-status-conditions/lab-status-conditions.component";
import { ReferenceItemComponent } from "../reference-item/reference-item.component";
import { LabDetailViewComponent } from "./lab-detail-view/lab-detail-view.component";
import { LabViewBasicComponent } from "../lab-view-basic/lab-view-basic.component";
import { LabViewStatusComponent } from "../lab-view-status/lab-view-status.component";
import { LabItemContentViewComponent } from "./lab-item-content-view/lab-item-content-view.component";
import { LabItemHistoryLogComponent } from "./lab-item-history-log/lab-item-history-log.component";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { CorpCatalogMasterHttpService } from "@shared/services/local-services/http/corp-catalog-master-http.service";
import { LabResultPatientConditionComponent } from './lab-item-create/lab-result/lab-result-patient-condition/lab-result-patient-condition.component';
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";
import { BasePricingViewComponent } from "../../base-pricing-view/base-pricing-view.component";

@NgModule({
	declarations: [
		LabItemComponent,
		LabItemListComponent,
		LabItemCreateComponent,
		LabResultComponent,
		LabResultValueRangeComponent,
		LabResultChoiceItemComponent,
		LabDetailViewComponent,
		LabItemContentViewComponent,
		LabItemHistoryLogComponent,
  LabResultPatientConditionComponent
	],
	providers: [
		LabItemWrapperService,
		LabItemHttpService,
		CropLabCatalogWrapperService,
		LabCatLogHttpService,
		CorpCatalogMasterHttpService,
    ConfirmationGuard
	],
	imports: [
		CommonModule,
		LabItemRoutingModule,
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
		BaseInfoComponent,
		LabStatusConditionsComponent,
		ReferenceItemComponent,
		LabViewBasicComponent,
		LabViewStatusComponent,
    BasePricingViewComponent,
		AccordionModule,
		BlockEmptyComponent
	]
})
export class LabItemModule {}
