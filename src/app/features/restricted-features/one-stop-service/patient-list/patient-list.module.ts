import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { PatientListComponent } from "./patient-list.component";
import { PatientListRoutingModule } from "./patient-list-routing.module";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { HeaderModule } from "@layout/header/header.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { PageModule } from "@layout/page/page.module";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { PatientListLayoutComponent } from "./patient-list-layout/patient-list-layout.component";

@NgModule({
	imports: [
		CommonModule,
		PatientListRoutingModule,
		TranslocoModule,
		PageLayoutsModule,
		HeaderModule,
		BreadcrumbV2Component,
		PageModule,
		TabLinksModule,
		ErrorHandlerComponent,
		PageFiltersCompactComponent,
		IconComponent,
		LoaderContentComponent
	],
	declarations: [PatientListComponent, PatientListLayoutComponent],
	// providers: [{ provide: TRANSLOCO_SCOPE, useValue: "oneStopService" }]
})
export class PatientListModule {}
