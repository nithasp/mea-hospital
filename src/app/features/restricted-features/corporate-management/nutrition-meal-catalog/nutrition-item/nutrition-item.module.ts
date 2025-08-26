import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { NutritionItemComponent } from "./nutrition-item.component";
import { NutritionItemRoutingModule } from "./nutrition-item-routing.module";
import { NutritionCreateComponent } from "./nutrition-create/nutrition-create.component";
import { NutritionListComponent } from "./nutrition-list/nutrition-list.component";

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

import { MatCardModule } from "@angular/material/card";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputChipsComponent } from "@ui/chips/input-chips/input-chips.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";

import { AccordionModule } from "@ui/accordion/accordion.module";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { BasicInfoComponent } from "../basic-info/basic-info.component";
import { NutritionIngredientComponent } from "../nutrition-ingredient/nutrition-ingredient.component";
import { NutritionStatusComponent } from "../nutrition-status/nutrition-status.component";
import { NutritionReferenceItemComponent } from "../nutrition-reference-item/nutrition-reference-item.component";
import { NutritionRoomgradeComponent } from "../nutrition-roomgrade/nutrition-roomgrade.component";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";

import { LabItemWrapperService } from "@shared/services/local-services/wrapper/corp-lab-item-wrapper.service";
import { CropLabCatalogWrapperService } from "@shared/services/local-services/wrapper/crop-lab-catlog-wrapper.service";
import { LabItemHttpService } from "@shared/services/local-services/http/corp-lab-item-http.service";
import { CorpCatalogMasterHttpService } from "@shared/services/local-services/http/corp-catalog-master-http.service";
import { LabCatLogHttpService } from "@shared/services/local-services/http/corp-lab-catlog.service";
import { BtnCheckboxFilterComponent } from "../../../../../shared/components/wrapper/btn-checkbox-filter/btn-checkbox-filter.component";
import { BtnDateFilterComponent } from "../../../../../shared/components/wrapper/btn-date-filter/btn-date-filter.component";
import { FiltersComboComponent } from "../../../../../shared/components/wrapper/filters-combo/filters-combo.component";
import { FilterComboHelper } from "./nutrition-list/nutrition-item-list-filter-combo.helper";
import { CorpPharmacyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-catalog-wrapper.servic";
import { CorpPharmacyCatalogHttpService } from "@shared/services/local-services/http/corp-pharmacy-catalog-http.service";
import { NutritionDetailViewComponent } from "./nutrition-detail-view/nutrition-detail-view.component";
import { NutritionViewBasicComponent } from "../nutrition-view-basic/nutrition-view-basic.component";
import { NutritionViewStatusComponent } from "../nutrition-view-status/nutrition-view-status.component";
import { NutritionItemContentViewComponent } from "./nutrition-item-content-view/nutrition-item-content-view.component";
import { NutritionItemWrapperService } from "@shared/services/local-services/wrapper/corp-nutrition-item-wrapper.service";
import { NutritionItemHttpService } from "@shared/services/local-services/http/corp-nutrition-item-http.service";
import { WardSetupHttpService } from "@shared/services/local-services/http/ward-setup-item-http.service";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { NutritionItemPricingComponent } from './nutrition-item-pricing/nutrition-item-pricing.component';
import { BasePricingComponent } from "../../base-pricing/base-pricing.component";
import { BasePricingViewComponent } from "../../base-pricing-view/base-pricing-view.component";
import { CorpPharmacyItemWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-item-wrapper.service";
import { CorpPharmacyItemHttpService } from "@shared/services/local-services/http/corp-pharmacy-item-http.service";
import { InnerSideMenuComponent } from "@shared/components/wrapper/inner-side-menu/inner-side-menu.component";

@NgModule({
	declarations: [
		NutritionItemComponent,
		NutritionCreateComponent,
		NutritionListComponent,
		NutritionDetailViewComponent,
		NutritionItemContentViewComponent,
  NutritionItemPricingComponent
		// BasicInfoComponent
	],
	providers: [
		LabItemWrapperService,
		LabItemHttpService,
		CropLabCatalogWrapperService,
		CorpCatalogMasterHttpService,
		LabCatLogHttpService,
		FilterComboHelper,
    ConfirmationGuard,
		CorpPharmacyCatalogWrapperService,
		CorpPharmacyCatalogHttpService,
    CorpPharmacyItemWrapperService,
    CorpPharmacyItemHttpService,
		NutritionItemWrapperService,
    WardSetupHttpService,
    WardSetupWrapperService,
    NutritionItemHttpService
	],
	imports: [
		CommonModule,
		NutritionItemRoutingModule,
		RouterLink,
		RouterLinkActive,
		TranslocoModule,
    InnerSideMenuComponent,
		PageLayoutsModule,
		HeaderModule,
		PageModule,
    BasePricingViewComponent,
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
    BasePricingComponent,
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
		MatCardModule,
		CardInnerComponent,
		InputTextareaComponent,
		InputChipsComponent,
		InputDateComponent,
		AccordionModule,
		BlockEmptyComponent,
		BasicInfoComponent,
		NutritionIngredientComponent,
		NutritionStatusComponent,
		NutritionReferenceItemComponent,
		ButtonComponent,
		NutritionRoomgradeComponent,
		BtnCheckboxFilterComponent,
		BtnDateFilterComponent,
		FiltersComboComponent,
		NutritionViewBasicComponent,
		NutritionViewStatusComponent
	]
})
export class NutritionItemModule {}
