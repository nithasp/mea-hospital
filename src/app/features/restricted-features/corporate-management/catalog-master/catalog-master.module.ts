import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatMenuModule } from "@angular/material/menu";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { CorpCatalogMasterHttpService } from "@shared/services/local-services/http/corp-catalog-master-http.service";
import { LabCatLogHttpService } from "@shared/services/local-services/http/corp-lab-catlog.service";
import { CorpCatalogMasterWrapperService } from "@shared/services/local-services/wrapper/corp-catalog-master-wrapper.service";
import { CropLabCatalogWrapperService } from "@shared/services/local-services/wrapper/crop-lab-catlog-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";

import { CatalogMasterListComponent } from "./catalog-master-list/catalog-master-list.component";
import { CatalogUpdateComponent } from "./catalog-update/catalog-update.component";
import { LabViewComponent } from "./detailed-view/lab-view/lab-view.component";
import { RadiologyViewComponent } from "./detailed-view/radiology-view/radiology-view.component";
import { ServicesViewComponent } from "./detailed-view/services-view/services-view.component";
import { SupplyViewComponent } from "./detailed-view/supply-view/supply-view.component";
import { ViewDrawerComponent } from "./detailed-view/view-drawer/view-drawer.component";
import { BasicInfoFormComponent } from "./shared/basic-info-form/basic-info-form.component";
import { BasicInfoViewComponent } from "./shared/basic-info-view/basic-info-view.component";
import { CatalogMasterRoutingModule } from "./catalog-master-routing.module";

@NgModule({
	declarations: [
		CatalogMasterListComponent,
		ViewDrawerComponent,
		RadiologyViewComponent,
		LabViewComponent,
		ServicesViewComponent,
		CatalogUpdateComponent,
		SupplyViewComponent
	],
	providers: [
		CorpCatalogMasterHttpService,
		CorpCatalogMasterWrapperService,
		CropLabCatalogWrapperService,
		LabCatLogHttpService
	],
	imports: [
		CommonModule,
		CatalogMasterRoutingModule,
		TranslocoModule,
		MatMenuModule,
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
		DrawerComponent,
		BasicInfoViewComponent,
		BasicInfoFormComponent,
		LoaderContentComponent,
		UpdateAtInfoV2Component
	]
})
export class CatalogMasterModule {}
