import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { RadiologyCatalogRoutingModule } from "./radiology-catalog-routing.module";
import { RadiologyCatalogLayoutComponent } from "./radiology-catalog-layout/radiology-catalog-layout.component";

import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { TranslocoModule } from "@jsverse/transloco";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { InnerSideMenuComponent } from "@shared/components/wrapper/inner-side-menu/inner-side-menu.component";

@NgModule({
	declarations: [RadiologyCatalogLayoutComponent],
	imports: [
		CommonModule,
		RadiologyCatalogRoutingModule,
		PageLayoutsModule,
		HeaderModule,
		PageModule,
		TranslocoModule,
		BreadcrumbV2Component,
		InputTextComponent,
		TabLinksModule,
		InnerSideMenuComponent
	]
})
export class RadiologyCatalogModule {}
