import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";

import { ServiceCatalogRoutingModule } from "./service-catalog-routing.module";
import { ServiceCatalogComponent } from "./service-catalog/service-catalog.component";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { TranslocoModule } from "@jsverse/transloco";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";

@NgModule({
	declarations: [ServiceCatalogComponent],
	imports: [CommonModule, ServiceCatalogRoutingModule,PageLayoutsModule,
		HeaderModule,
		PageModule,
		BreadcrumbV2Component,
    TranslocoModule]
})
export class ServiceCatalogModule {}
