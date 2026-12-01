import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { CorpCatalogMasterHttpService } from "@shared/services/local-services/http/corp-catalog-master-http.service";
import { CorpCatalogMasterWrapperService } from "@shared/services/local-services/wrapper/corp-catalog-master-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";

import { BasicInfoFormComponent } from "../shared/basic-info-form/basic-info-form.component";
import { CategoryTableFormComponent } from "../shared/category-table-form/category-table-form.component";
import { UnitTableFormComponent } from "../shared/unit-table-form/unit-table-form.component";

import { ModalityTypeComponent } from "./modality-type/modality-type.component";
import { OrderUnitComponent } from "./order-unit/order-unit.component";
import { CatalogRadiologyMasterComponent } from "./catalog-radiology-master.component";
import { CatalogRadiologyMasterRoutingModule } from "./catalog-radiology-master-routing.module";

@NgModule({
	declarations: [CatalogRadiologyMasterComponent, ModalityTypeComponent, OrderUnitComponent],
	providers: [CorpCatalogMasterHttpService, CorpCatalogMasterWrapperService],
	imports: [
		CommonModule,
		CatalogRadiologyMasterRoutingModule,
		TranslocoModule,
		ReactiveFormsModule,
		BasicInfoFormComponent,
		PageLayoutsModule,
		PageModule,
		HeaderModule,
		ErrorHandlerComponent,
		CardComponent,
		GenericTableModule,
		ButtonComponent,
		IconComponent,
		BreadcrumbV2Component,
		InputTextComponent,
		TabComponent,
		BlockInfoComponent,
		LoaderContentComponent,
		InputSlideToggleComponent,
		UnitTableFormComponent,
		DialogComponent,
		CategoryTableFormComponent,
		TabLinksModule,
		PageFiltersComponent
	]
})
export class CatalogRadiologyMasterModule {}
