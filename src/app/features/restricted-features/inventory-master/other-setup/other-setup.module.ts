import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { OtherSetupRoutingModule } from "./other-setup-routing.module";
import { OtherSetupComponent } from "./other-setup.component";
import { TranslocoModule } from "@jsverse/transloco";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { PageModule } from "@layout/page/page.module";
import { HeaderModule } from "@layout/header/header.module";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { BasicInfoViewComponent } from "../../corporate-management/catalog-master/shared/basic-info-view/basic-info-view.component";
import { BasicInfoFormComponent } from "../../corporate-management/catalog-master/shared/basic-info-form/basic-info-form.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";
import { UnitComponent } from "./other-setup-tab/unit/unit.component";
import { CategoryComponent } from "./other-setup-tab/category/category.component";
import { TabBaseComponent } from "./other-setup-tab/tab-base/tab-base.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { InventoryMasterOtherSetupHttpService } from "@shared/services/local-services/http/inventory-master-other-setup-http.service";
import { ItemStatusComponent } from "./other-setup-tab/item-status/item-status.component";
import { CompanyTypeComponent } from "./other-setup-tab/company-type/company-type.component";
import { BusinessCategoryComponent } from "./other-setup-tab/business-category/business-category.component";
import { StockCategoryComponent } from "./other-setup-tab/stock-category/stock-category.component";
import { CompanyRemarkComponent } from "./other-setup-tab/company-remark/company-remark.component";
import { PurchaseTypeComponent } from "./other-setup-tab/purchase-type/purchase-type.component";
import { ProjectComponent } from "./other-setup-tab/project/project.component";
import { PoNumberComponent } from "./other-setup-tab/po-number/po-number.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";

@NgModule({
	declarations: [
		OtherSetupComponent,
		UnitComponent,
		CategoryComponent,
		TabBaseComponent,
		ItemStatusComponent,
		CompanyTypeComponent,
		BusinessCategoryComponent,
		StockCategoryComponent,
		CompanyRemarkComponent,
		PurchaseTypeComponent,
		ProjectComponent,
		PoNumberComponent,
	],
	providers: [InventoryMasterOtherSetupWrapperService, InventoryMasterOtherSetupHttpService, ConfirmationGuard],
	imports: [
		CommonModule,
		OtherSetupRoutingModule,
		TranslocoModule,
		PageLayoutsModule,
		PageModule,
		HeaderModule,
		ErrorHandlerComponent,
		CardComponent,
		GenericTableModule,
		ButtonComponent,
		IconComponent,
		BlockInfoComponent,
		BreadcrumbV2Component,
		BasicInfoViewComponent,
		BasicInfoFormComponent,
		LoaderContentComponent,
		UpdateAtInfoV2Component,
		TabLinksModule,
		InputSlideToggleComponent,
		PageFiltersComponent,
		InputTextComponent,
    InputTextareaComponent,
    SelectComponent,
	],
})
export class OtherSetupModule {}
