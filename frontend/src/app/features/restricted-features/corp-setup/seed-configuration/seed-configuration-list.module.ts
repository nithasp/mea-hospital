import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { ProgressStatusWrapperComponent } from "@shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component";
import { StatusSelectorComponent } from "@shared/components/wrapper/status-selector/status-selector.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { SeedConfigurationHttpService } from "@shared/services/local-services/http/seed-configuration-http.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { SeedConfigurationWrapperService } from "@shared/services/local-services/wrapper/seed-configuration-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { SeedConfigurationDetailsComponent } from "./seed-configuration-details/seed-configuration-details.component";
import { SeedConfigurationListRoutingModule } from "./seed-configuration-list-routing.module";

@NgModule({
	declarations: [SeedConfigurationDetailsComponent],
	imports: [
		CommonModule,
		SeedConfigurationListRoutingModule,
		BreadcrumbComponent,
		PageLayoutsModule,
		TranslocoModule,
		PageModule,
		ErrorHandlerComponent,
		ButtonComponent,
		IconComponent,
		HeaderModule,
		LoaderContentComponent,
		BlockInfoComponent,
		TextInfoComponent,
		InputTextComponent,
		CardComponent,
		IsEmptyPipe,
		ProgressStatusWrapperComponent,
		TableBaseComponent,
		InputRadioComponent,
		SelectComponent,
		StatusSelectorComponent
	],
	providers: [CompanyWrapperService, CompanyHttpService, SeedConfigurationWrapperService, SeedConfigurationHttpService]
})
export class SeedConfigurationListModule {}
