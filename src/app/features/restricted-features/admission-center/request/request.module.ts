import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { InnerSideMenuComponent } from "@shared/components/wrapper/inner-side-menu/inner-side-menu.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";

import { RequestLayoutComponent } from "./request-layout/request-layout.component";
import { RequestRoutingModule } from "./request-routing.module";

@NgModule({
	declarations: [RequestLayoutComponent],
	imports: [
		CommonModule,
		RequestRoutingModule,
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
export class RequestModule {}
